import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 1080, H = 1920;
const timing = await (await fetch('./timing.json')).json();
const S = timing.sentences.map(s => s.start);          // sentence start times
const END = timing.duration;

// ---------- background: warm dark gradient + stars ----------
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

// ---------- renderer ----------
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

// soft contact shadow catcher
const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.35 }));
shadowPlane.rotation.x = -Math.PI / 2; shadowPlane.position.y = -1.05; shadowPlane.receiveShadow = true;
scene.add(shadowPlane);

// ---------- materials ----------
const M = {
  chrome: new THREE.MeshStandardMaterial({ color: 0xe8e8e8, metalness: 1, roughness: 0.18 }),
  darkPlastic: new THREE.MeshStandardMaterial({ color: 0x15171a, metalness: 0.2, roughness: 0.45 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.35, emissive: 0xffffff, emissiveIntensity: 0.25 }),
  orange: new THREE.MeshStandardMaterial({ color: 0xff6a1a, emissive: 0xff5a00, emissiveIntensity: 0.9, roughness: 0.3 }),
  carPaint: new THREE.MeshPhysicalMaterial({ color: 0xb3141c, metalness: 0.45, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x0c1218, metalness: 0.1, roughness: 0.05, clearcoat: 1 }),
  tire: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.85 }),
  pumpBody: new THREE.MeshStandardMaterial({ color: 0xeeeae0, roughness: 0.4 }),
  pumpGreen: new THREE.MeshStandardMaterial({ color: 0x1f8a4c, roughness: 0.4 }),
  screen: new THREE.MeshStandardMaterial({ color: 0x0a2a1a, emissive: 0x2cff8a, emissiveIntensity: 0.35 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 1, roughness: 0.25 }),
};

function shadowAll(o) { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); }

// ---------- GAUGE ----------
const gauge = new THREE.Group();
{
  // face texture: ticks, E / F, red zone
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024;
  const c = cv.getContext('2d');
  const gr = c.createRadialGradient(512, 512, 40, 512, 512, 512);
  gr.addColorStop(0, '#1d2127'); gr.addColorStop(1, '#07080a');
  c.fillStyle = gr; c.fillRect(0, 0, 1024, 1024);
  const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2;
  for (let i = 0; i <= 8; i++) {
    const a = a0 + (a1 - a0) * i / 8, big = i % 4 === 0;
    c.strokeStyle = i <= 1 ? '#ff3b30' : '#f4f4f4'; c.lineWidth = big ? 16 : 9; c.lineCap = 'round';
    const r0 = big ? 330 : 360, r1 = 420;
    c.beginPath(); c.moveTo(512 + Math.cos(a) * r0, 512 + Math.sin(a) * r0);
    c.lineTo(512 + Math.cos(a) * r1, 512 + Math.sin(a) * r1); c.stroke();
  }
  c.fillStyle = '#f4f4f4'; c.font = 'bold 110px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('E', 512 + Math.cos(a0) * 250, 512 + Math.sin(a0) * 250);
  c.fillText('F', 512 + Math.cos(a1) * 250, 512 + Math.sin(a1) * 250);
  c.font = '600 64px Inter, sans-serif'; c.fillText('1/2', 512, 230);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;

  const housing = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.38, 0.38, 96), M.darkPlastic);
  housing.rotation.x = Math.PI / 2; housing.position.z = -0.2; gauge.add(housing);
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.075, 32, 128), M.chrome); gauge.add(bezel);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.24, 96),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.35 }));
  face.position.z = 0.0; gauge.add(face);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(1.24, 96),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0, clearcoat: 1 }));
  lens.position.z = 0.09; gauge.add(lens);

  // needle (pointing ~ 1/4 tank)
  const needle = new THREE.Group();
  const nBar = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.05, 0.03), M.orange); nBar.position.x = 0.42; needle.add(nBar);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 48), M.chrome); hub.rotation.x = Math.PI / 2; needle.add(hub);
  needle.position.z = 0.04; needle.rotation.z = -(Math.PI * 0.8 + Math.PI * 1.4 * 0.3) ; gauge.add(needle);
  gauge.userData.needle = needle;

  // fuel pump icon (extruded)
  const s = new THREE.Shape();
  s.moveTo(-0.16, -0.22); s.lineTo(0.16, -0.22); s.lineTo(0.16, 0.2); s.quadraticCurveTo(0.16, 0.24, 0.12, 0.24);
  s.lineTo(-0.12, 0.24); s.quadraticCurveTo(-0.16, 0.24, -0.16, 0.2); s.lineTo(-0.16, -0.22);
  const win = new THREE.Path(); win.moveTo(-0.1, 0.04); win.lineTo(0.1, 0.04); win.lineTo(0.1, 0.17); win.lineTo(-0.1, 0.17); win.lineTo(-0.1, 0.04);
  s.holes.push(win);
  const pumpIcon = new THREE.Group();
  pumpIcon.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3 }), M.white));
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.16, 0.12, 0.025), new THREE.Vector3(0.26, 0.1, 0.025), new THREE.Vector3(0.27, -0.12, 0.025),
    new THREE.Vector3(0.33, -0.16, 0.025), new THREE.Vector3(0.34, 0.05, 0.025)]), 40, 0.022, 12), M.white);
  pumpIcon.add(hose);
  pumpIcon.position.set(0.0, -0.74, 0.03);
  gauge.add(pumpIcon); gauge.userData.pumpIcon = pumpIcon;

  // the arrow (triangle pointing LEFT)
  const t = new THREE.Shape(); t.moveTo(-0.13, 0); t.lineTo(0.07, 0.11); t.lineTo(0.07, -0.11); t.lineTo(-0.13, 0);
  const arrow = new THREE.Mesh(new THREE.ExtrudeGeometry(t, { depth: 0.05, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 3 }),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.3 }));
  arrow.position.set(-0.4, -0.72, 0.03);
  gauge.add(arrow); gauge.userData.arrow = arrow;
  shadowAll(gauge);
  scene.add(gauge);
}

// ---------- CAR ----------
const car = new THREE.Group();
{
  const p = new THREE.Shape();   // side profile, x = length, y = height
  p.moveTo(-2.0, 0.25);
  p.lineTo(-2.05, 0.62); p.quadraticCurveTo(-2.0, 0.78, -1.75, 0.82);
  p.lineTo(-0.95, 0.88); p.quadraticCurveTo(-0.55, 1.42, -0.1, 1.45);
  p.lineTo(0.75, 1.42); p.quadraticCurveTo(1.25, 1.38, 1.55, 0.95);
  p.lineTo(1.95, 0.85); p.quadraticCurveTo(2.08, 0.75, 2.05, 0.4);
  p.lineTo(2.0, 0.25); p.lineTo(-2.0, 0.25);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(p, { depth: 1.6, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.12, bevelSegments: 8, curveSegments: 24 }), M.carPaint);
  body.position.z = -0.8; car.add(body);

  const w = new THREE.Shape();  // window band
  w.moveTo(-0.82, 0.92); w.quadraticCurveTo(-0.5, 1.33, -0.1, 1.35); w.lineTo(0.72, 1.33);
  w.quadraticCurveTo(1.1, 1.3, 1.38, 0.95); w.lineTo(-0.82, 0.92);
  const glass = new THREE.Mesh(new THREE.ExtrudeGeometry(w, { depth: 1.86, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.05, bevelSegments: 4 }), M.glass);
  glass.position.z = -0.93; car.add(glass);
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.44, 2.0), M.carPaint); pillar.position.set(0.3, 1.13, 0); car.add(pillar);

  for (const [x, z] of [[-1.3, 0.82], [1.3, 0.82], [-1.3, -0.82], [1.3, -0.82]]) {
    const wh = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.14, 24, 48), M.tire); wh.add(tire);
    const rimM = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.12, 40), M.chrome); rimM.rotation.x = Math.PI / 2; wh.add(rimM);
    wh.position.set(x, 0.3, z); car.add(wh);
  }
  for (const s of [1, -1]) {  // lights
    const hl = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.12, 0.36, 3, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d0, emissiveIntensity: 1.2 }));
    hl.position.set(-2.12, 0.66, s * 0.55); car.add(hl);
    const tl = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.12, 0.36, 3, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff0000, emissiveIntensity: 1.0 }));
    tl.position.set(2.1, 0.72, s * 0.55); car.add(tl);
  }
  // fuel door on the LEFT side (car's left = +z when car faces +x)
  const doorPivot = new THREE.Group(); doorPivot.position.set(1.32, 0.95, 0.93);
  const door = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.3, 0.04, 4, 0.06), M.carPaint);
  door.position.x = 0.15; doorPivot.add(door);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 32), M.darkPlastic);
  cap.rotation.x = Math.PI / 2; cap.position.set(1.47, 0.95, 0.9); car.add(cap);
  car.add(doorPivot); car.userData.door = doorPivot; car.userData.capPos = new THREE.Vector3(1.47, 0.95, 0.95);
  car.position.y = -1.05; car.scale.setScalar(0.62);
  shadowAll(car);
  scene.add(car);
}

// ---------- GAS PUMP ----------
const pump = new THREE.Group();
{
  const base = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.12, 0.6, 4, 0.04), M.darkPlastic); base.position.y = 0.06; pump.add(base);
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.75, 1.9, 0.5, 6, 0.08), M.pumpBody); body.position.y = 1.07; pump.add(body);
  const band = new THREE.Mesh(new RoundedBoxGeometry(0.77, 0.35, 0.52, 4, 0.06), M.pumpGreen); band.position.y = 1.75; pump.add(band);
  const scr = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.3, 0.05, 3, 0.02), M.screen); scr.position.set(0, 1.3, 0.26); pump.add(scr);
  const holster = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.3, 0.14, 3, 0.03), M.darkPlastic); holster.position.set(0.3, 0.85, 0.3); pump.add(holster);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.38, 1.6, 0.1), new THREE.Vector3(0.6, 1.2, 0.2), new THREE.Vector3(0.55, 0.45, 0.3), new THREE.Vector3(0.35, 0.8, 0.35)]), 50, 0.035, 12), M.darkPlastic);
  pump.add(hose);
  pump.position.set(1.05, -1.05, 1.75); pump.scale.setScalar(0.62);
  shadowAll(pump);
  scene.add(pump);
}

// ---------- KEYS ----------
const keys = new THREE.Group();
{
  const fob = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.95, 0.2, 8, 0.12), M.darkPlastic); keys.add(fob);
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 32), M.chrome);
    b.rotation.x = Math.PI / 2; b.position.set(0, 0.22 - i * 0.2, 0.1); keys.add(b);
  }
  const ks = new THREE.Shape();
  ks.moveTo(-0.06, 0); ks.lineTo(0.06, 0); ks.lineTo(0.06, -0.7); ks.lineTo(0.0, -0.8); ks.lineTo(-0.06, -0.72);
  ks.lineTo(-0.06, -0.6); ks.lineTo(-0.1, -0.55); ks.lineTo(-0.06, -0.5); ks.lineTo(-0.06, -0.38); ks.lineTo(-0.11, -0.32); ks.lineTo(-0.06, -0.27); ks.lineTo(-0.06, 0);
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(ks, { depth: 0.04, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01 }), M.chrome);
  blade.position.set(0, -0.45, -0.02); keys.add(blade);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.03, 16, 64), M.gold); ring.position.y = 0.7; keys.add(ring);
  shadowAll(keys);
  scene.add(keys);
}

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const easeInOut = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const backOut = x => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const segOf = t => { let i = 0; while (i + 1 < S.length && t >= S[i + 1]) i++; return i; };
const segEnd = i => (i + 1 < S.length ? S[i + 1] : END);

// presence of a group: 0..1 inside its intervals with pop in / out
function presence(t, intervals) {
  let p = 0;
  for (const [a, b] of intervals) {
    if (t < a - 0.01 || t > b + 0.3) continue;
    const pin = a <= 0.01 ? 1 : backOut((t - a - 0.12) / 0.45);
    const pout = b >= END ? 1 : 1 - easeInOut((t - b) / 0.25);
    p = Math.max(p, Math.min(pin, pout));
  }
  return p;
}

// camera shots per sentence
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const SHOTS = [
  { pos: v(-0.6, 0.6, 8.2), look: v(-0.22, 0.3, 0) },        // 0 gauge wide
  { pos: v(0.5, -0.3, 4.6), look: v(0.0, -0.25, 0) },     // 1 pump icon close
  { pos: v(-0.7, -0.4, 4.2), look: v(-0.4, -0.3, 0) },    // 2 arrow close
  { pos: v(0.6, 1.3, 9.4), look: v(0.2, 0.0, 0) },        // 3 car, left side
  { pos: v(1.5, 1.6, 10.8), look: v(0.95, 0.05, 0.4) },    // 4 car + pump
  { pos: v(0.0, 0.2, 7.0), look: v(0, 0.2, 0) },          // 5 keys
  { pos: v(0.8, 0.4, 7.6), look: v(0, 0.3, 0) },          // 6 gauge final
];

// highlight rings (2D overlay, projected from 3D points)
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

// captions
const capEl = document.getElementById('cap');
const words = timing.words;
const chunks = [];   // split each sentence into chunks of max 4 words
timing.sentences.forEach((s, si) => {
  const ws = words.filter(w => w.si === si);
  for (let i = 0; i < ws.length; i += 4) chunks.push(ws.slice(i, i + 4));
});
function captions(t) {
  let ch = null;
  for (const c of chunks) if (t >= c[0].start - 0.05) ch = c;
  if (!ch || t > ch[ch.length - 1].end + 0.6 && ch === chunks[chunks.length - 1]) { capEl.innerHTML = ''; return; }
  let html = '';
  ch.forEach((w, i) => {
    if (t < w.start - 0.03) return;
    const next = ch[i + 1];
    const isNow = !next || t < next.start - 0.03;
    const cls = w.key ? 'w key' : isNow ? 'w now' : 'w';
    html += `<span class="${cls}">${w.text}</span>`;
  });
  capEl.innerHTML = html;
}

// ---------- frame ----------
window.renderAt = function (t) {
  const i = segOf(t), u = t - S[i];
  // camera: ease from previous shot to this shot, plus gentle drift
  const prev = SHOTS[Math.max(0, i - 1)], cur = SHOTS[i];
  const k = i === 0 ? 1 : easeInOut(u / 0.35);
  const pos = prev.pos.clone().lerp(cur.pos, k), look = prev.look.clone().lerp(cur.look, k);
  pos.x += Math.sin(t * 0.35) * 0.18; pos.y += Math.sin(t * 0.27) * 0.08;
  camera.position.copy(pos); camera.lookAt(look);

  // groups
  const gP = presence(t, [[0, S[3]], [S[6], END]]);
  gauge.scale.setScalar(Math.max(gP, 0.0001)); gauge.visible = gP > 0.001;
  gauge.rotation.y = -0.35 + Math.sin(t * 0.4) * 0.12; gauge.rotation.x = -0.08;
  const arrow = gauge.userData.arrow;
  const pulse = i === 2 ? 1 + 0.18 * Math.max(0, Math.sin(u * 7)) : 1;
  arrow.scale.setScalar(pulse);
  arrow.position.x = -0.4 - (i === 2 ? 0.05 * Math.max(0, Math.sin(u * 7)) : 0);
  arrow.material.emissiveIntensity = i === 2 ? 0.35 + 0.8 * Math.max(0, Math.sin(u * 7)) : 0.35;
  gauge.userData.needle.rotation.z = -(Math.PI * 0.8 + Math.PI * 1.4 * (0.22 + 0.03 * Math.sin(t)));

  const cP = presence(t, [[S[3], S[5]]]);
  car.visible = cP > 0.001; car.scale.setScalar(0.62 * Math.max(cP, 0.0001));
  car.rotation.y = -0.35 + (t - S[3]) * 0.08;
  const doorOpen = i === 3 ? easeOut((u - 0.9) / 0.6) : i === 4 ? 1 : 0;
  car.userData.door.rotation.y = doorOpen * 1.6;

  const pP = presence(t, [[S[4], S[5]]]);
  pump.visible = pP > 0.001;
  pump.scale.setScalar(0.62 * Math.max(pP, 0.0001));
  pump.position.x = 1.75 + (1 - easeOut((t - S[4]) / 0.7)) * 1.8;
  pump.rotation.y = -0.6;

  const kP = presence(t, [[S[5], S[6]]]);
  keys.visible = kP > 0.001; keys.scale.setScalar(Math.max(kP, 0.0001));
  keys.rotation.y = (t - S[5]) * 1.6; keys.rotation.z = 0.25; keys.position.y = -0.25 + Math.sin(t * 2) * 0.05;

  renderer.render(scene, camera);

  // overlay rings
  fx.clearRect(0, 0, W, H);
  const wp = o => { const vv = new THREE.Vector3(); o.getWorldPosition(vv); return vv; };
  scene.updateMatrixWorld();
  if (i === 0 || i === 6) ring(wp(arrow), 70, (u - 0.5) / 0.5);
  if (i === 1) ring(wp(gauge.userData.pumpIcon).add(v(0.08, 0.02, 0.03)), 120, (u - 0.6) / 0.5);
  if (i === 2) ring(wp(arrow), 120, (u - 0.2) / 0.4);
  if (i === 3) ring(car.localToWorld(car.userData.capPos.clone()), 60, (u - 1.2) / 0.5);
  captions(t);
};

window.sceneReady = true;
window.renderAt(0);
