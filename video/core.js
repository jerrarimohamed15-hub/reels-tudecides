// Shared engine for the 3D "datos curiosos" Reels.
// Each reel lives in reels/<name>.js and exports default (ctx) => ({ shots, update, rings }).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 1080, H = 1920;
const reelName = new URLSearchParams(location.search).get('reel');
const timing = await (await fetch(`./timing/${reelName}.json`)).json();
const S = timing.sentences.map(s => s.start);
const END = timing.duration;

// ---------- background ----------
{
  const c = document.getElementById('bg').getContext('2d');
  const g = c.createRadialGradient(W / 2, H * 0.45, 50, W / 2, H * 0.45, H * 0.75);
  g.addColorStop(0, '#3a2a1c'); g.addColorStop(0.55, '#1d140d'); g.addColorStop(1, '#0a0705');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) {
    const x = rnd() * W, y = rnd() * H, r = rnd() * 1.6 + 0.3;
    c.fillStyle = `rgba(255,235,200,${0.15 + rnd() * 0.45})`;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  }
}

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);
const key = new THREE.DirectionalLight(0xfff1dd, 2.4); key.position.set(3, 5, 4); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6;
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
scene.add(key);
const rim = new THREE.DirectionalLight(0xffc890, 1.4); rim.position.set(-4, 2, -3); scene.add(rim);
scene.add(new THREE.AmbientLight(0xffffff, 0.25));
const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.35 }));
shadowPlane.rotation.x = -Math.PI / 2; shadowPlane.position.y = -1.6; shadowPlane.receiveShadow = true;
scene.add(shadowPlane);

const M = {
  chrome: new THREE.MeshStandardMaterial({ color: 0xe8e8e8, metalness: 1, roughness: 0.18 }),
  darkPlastic: new THREE.MeshStandardMaterial({ color: 0x15171a, metalness: 0.2, roughness: 0.45 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.35 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 1, roughness: 0.25 }),
  copper: new THREE.MeshStandardMaterial({ color: 0xc8743c, metalness: 1, roughness: 0.3 }),
  air: new THREE.MeshStandardMaterial({ color: 0xbff6ff, emissive: 0x9ef0ff, emissiveIntensity: 0.9, transparent: true, opacity: 0.85 }),
};

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const easeInOut = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const backOut = x => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const segOf = t => { let i = 0; while (i + 1 < S.length && t >= S[i + 1]) i++; return i; };
function shadowAll(o) { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); }
function presence(t, intervals) {   // 0..1 with pop in / out, intervals are [sentence index, sentence index | 'end']
  let p = 0;
  for (let [a, b] of intervals) {
    a = S[a]; b = b === 'end' ? END : S[b];
    if (t < a - 0.01 || t > b + 0.3) continue;
    const pin = a <= 0.01 ? 1 : backOut((t - a - 0.12) / 0.45);
    const pout = b >= END ? 1 : 1 - easeInOut((t - b) / 0.25);
    p = Math.max(p, Math.min(pin, pout));
  }
  return p;
}
function show(obj, p, base = 1) { obj.visible = p > 0.001; obj.scale.setScalar(base * Math.max(p, 0.0001)); }
const wp = (o, local) => { scene.updateMatrixWorld(); return local ? o.localToWorld(local.clone()) : o.getWorldPosition(new THREE.Vector3()); };
function canvasTex(size, draw, h) {
  const cv = document.createElement('canvas'); cv.width = size; cv.height = h || size;
  draw(cv.getContext('2d'), cv.width, cv.height);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

const fx = document.getElementById('fx').getContext('2d');
function ring(worldPos, radius, progress) {
  if (progress <= 0) return;
  const p = worldPos.clone().project(camera);
  const x = (p.x * 0.5 + 0.5) * W, y = (-p.y * 0.5 + 0.5) * H;
  fx.save();
  fx.strokeStyle = '#43e6a6'; fx.lineWidth = 7; fx.shadowColor = 'rgba(67,230,166,0.7)'; fx.shadowBlur = 18;
  fx.beginPath(); fx.arc(x, y, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * easeOut(progress)); fx.stroke();
  fx.restore();
}

// ---------- captions ----------
const capEl = document.getElementById('cap');
const chunks = [];
timing.sentences.forEach((s, si) => {
  const ws = timing.words.filter(w => w.si === si);
  for (let i = 0; i < ws.length; i += 4) chunks.push(ws.slice(i, i + 4));
});
function captions(t) {
  let ch = null;
  for (const c of chunks) if (t >= c[0].start - 0.05) ch = c;
  if (!ch || (t > ch[ch.length - 1].end + 0.6 && ch === chunks[chunks.length - 1])) { capEl.innerHTML = ''; return; }
  let html = '';
  ch.forEach((w, i) => {
    if (t < w.start - 0.03) return;
    const next = ch[i + 1];
    const isNow = !next || t < next.start - 0.03;
    html += `<span class="${w.key ? 'w key' : isNow ? 'w now' : 'w'}">${w.text}</span>`;
  });
  capEl.innerHTML = html;
}

// ---------- reel ----------
const ctx = { THREE, RoundedBoxGeometry, scene, camera, renderer, M, S, END, clamp, easeOut, easeInOut, backOut, v,
  shadowAll, presence, show, wp, ring, canvasTex };
const reel = (await import(`./reels/${reelName}.js`)).default(ctx);

window.renderAt = function (t) {
  const i = segOf(t), u = t - S[i];
  const shots = reel.shots;
  const prev = shots[Math.max(0, i - 1)], cur = shots[i];
  const k = i === 0 ? 1 : easeInOut(u / 0.35);
  const pos = prev.pos.clone().lerp(cur.pos, k), look = prev.look.clone().lerp(cur.look, k);
  pos.x += Math.sin(t * 0.35) * 0.15; pos.y += Math.sin(t * 0.27) * 0.07;
  camera.position.copy(pos); camera.lookAt(look);
  reel.update(t, i, u);
  renderer.render(scene, camera);
  fx.clearRect(0, 0, W, H);
  scene.updateMatrixWorld();
  reel.rings(t, i, u);
  captions(t);
};
window.sceneReady = true;
window.renderAt(0);
