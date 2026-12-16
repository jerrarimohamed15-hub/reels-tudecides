// Usage:
//   node render.mjs <reel> preview <t1> <t2> ...   -> build/<reel>_<t>.jpg
//   node render.mjs <reel> full [out.mp4]           -> MP4 with voiceover (FPS env, default 60)
// <reel> = gasolina (legacy scene.html) or any reels/<name>.js
import { createRequire } from 'module';
import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');

const [reel, mode = 'preview', ...rest] = process.argv.slice(2);
const root = process.cwd();
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(root) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);
const port = server.address().port;
const url = reel === 'gasolina' ? `http://localhost:${port}/scene.html` : `http://localhost:${port}/reel.html?reel=${reel}`;
const timing = JSON.parse(fs.readFileSync(`timing/${reel}.json`));
const fps = Number(process.env.FPS || 60);

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
page.on('pageerror', e => console.log('pageerror:', e.message));
await page.goto(url);
await page.waitForFunction('window.sceneReady === true', null, { timeout: 60000 });
await page.evaluate(() => document.fonts.ready);
fs.mkdirSync('build', { recursive: true });

if (mode === 'preview') {
  for (const t of rest.map(Number)) {
    await page.evaluate(t => window.renderAt(t), t);
    await page.screenshot({ path: `build/${reel}_${t}.jpg`, type: 'jpeg', quality: 85 });
  }
} else {
  const out = rest[0] || `build/${reel}.mp4`;
  const n = Math.ceil(timing.duration * fps);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-i', `audio/${reel}.mp3`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'slow', '-r', String(fps),
    '-af', 'apad', '-t', String(timing.duration), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < n; f++) {
    await page.evaluate(t => window.renderAt(t), f / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 120 === 0) console.log(`${reel} frame ${f}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
}
await browser.close(); server.close();
