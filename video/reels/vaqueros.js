// Reel 1: el bolsillo pequeño de los vaqueros (8 frases)
export default function (c) {
  const { THREE, RoundedBoxGeometry, scene, M, v, shadowAll, presence, show, wp, ring, canvasTex, easeOut, easeInOut, S } = c;

  // denim texture with twill + stitching drawn by caller
  const denim = (w, h, extra) => canvasTex(1024, (g, W, H) => {
    g.fillStyle = '#2b4c7e'; g.fillRect(0, 0, W, H);
    let seed = 3; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = -H; i < W; i += 6) {
      g.strokeStyle = `rgba(${r() > 0.5 ? '200,215,240' : '10,25,55'},${0.04 + r() * 0.07})`; g.lineWidth = 2;
      g.beginPath(); g.moveTo(i, H); g.lineTo(i + H, 0); g.stroke();
    }
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.07})`; g.fillRect(r() * W, r() * H, 2, 2); }
    if (extra) extra(g, W, H);
  }, Math.round(1024 * h / w));
  const stitch = (g, pts, close) => {
    g.strokeStyle = '#e8a33a'; g.lineWidth = 7; g.setLineDash([18, 12]); g.lineCap = 'round';
    g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); if (close) g.closePath(); g.stroke(); g.setLineDash([]);
  };

  // ---- denim panel (front right of the jeans) ----
  const panel = new THREE.Group();
  const PW = 2.2, PH = 2.6;
  const panelTex = denim(PW, PH, (g, W, H) => {
    // waistband
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, 0, W, 210);
    stitch(g, [[0, 210], [W, 210]]); stitch(g, [[0, 30], [W, 30]]);
    // main pocket opening (curve) with shadow
    g.fillStyle = 'rgba(5,12,30,0.55)';
    g.beginPath(); g.moveTo(0, 230); g.quadraticCurveTo(80, 900, 640, 900); g.lineTo(0, 900); g.closePath();
    g.strokeStyle = 'rgba(5,12,30,0.8)'; g.lineWidth = 10;
    g.beginPath(); g.moveTo(10, 230); g.quadraticCurveTo(90, 880, 660, 890); g.stroke();
    stitch(g, [[40, 230], [70, 520], [200, 760], [660, 850]]);
    // side seam
    stitch(g, [[W - 40, 210], [W - 40, H]]);
  });
  const slab = new THREE.Mesh(new RoundedBoxGeometry(PW, PH, 0.14, 6, 0.06),
    new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.95 }));
  panel.add(slab);
  // coin pocket patch
  const cpTex = denim(0.62, 0.62, (g, W, H) => {
    stitch(g, [[24, 0], [24, H - 24], [W - 24, H - 24], [W - 24, 0]]);
    stitch(g, [[50, 0], [50, H - 50], [W - 50, H - 50], [W - 50, 0]]);
  });
  const coinPocket = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.62, 0.05, 4, 0.02),
    new THREE.MeshStandardMaterial({ map: cpTex, roughness: 0.95 }));
  coinPocket.position.set(-0.55, 0.48, 0.09); panel.add(coinPocket);
  const cpShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.05), new THREE.MeshBasicMaterial({ color: 0x050a18 }));
  cpShadow.position.set(-0.55, 0.785, 0.118); panel.add(cpShadow);
  // copper rivets
  const rivet = () => {
    const g = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.06, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.copper);
    head.rotation.x = Math.PI / 2; g.add(head);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 12, 32), M.copper); g.add(rim);
    return g;
  };
  const rivets = [[-0.86, 0.78], [-0.24, 0.78], [-1.0, 0.3], [0.95, 0.85]].map(([x, y]) => {
    const r = rivet(); r.position.set(x, y, 0.08); panel.add(r); return r;
  });
  // button + belt loop
  const btn = new THREE.Group();
  btn.add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 48), M.copper));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.copper); dome.position.y = 0.03; btn.add(dome);
  btn.rotation.x = Math.PI / 2; btn.position.set(0.75, 1.06, 0.1); panel.add(btn);
  const loop = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.5, 0.06, 3, 0.02), new THREE.MeshStandardMaterial({ map: cpTex, roughness: 0.95 }));
  loop.position.set(-0.2, 1.05, 0.11); panel.add(loop);
  shadowAll(panel); scene.add(panel);
  const sepia = new THREE.Color(0xd9b48c), white = new THREE.Color(0xffffff);

  // ---- coin + lighter ----
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.035, 48), M.gold);
  const lighter = new THREE.Group();
  lighter.add(new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.36, 0.1, 4, 0.04),
    new THREE.MeshPhysicalMaterial({ color: 0xd8261e, roughness: 0.15, clearcoat: 1 })));
  const top = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.09, 0.1, 3, 0.02), M.chrome); top.position.y = 0.23; lighter.add(top);
  shadowAll(coin); shadowAll(lighter); scene.add(coin, lighter);

  // ---- pocket watch ----
  const watch = new THREE.Group();
  const faceTex = canvasTex(512, (g, W) => {
    g.fillStyle = '#f6efe0'; g.beginPath(); g.arc(256, 256, 256, 0, 7); g.fill();
    g.fillStyle = '#1c1c1c'; g.font = '600 52px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    R.forEach((n, k) => { const a = k / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(n, 256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190); });
  });
  const caseM = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.16, 64), M.gold); caseM.rotation.x = Math.PI / 2; watch.add(caseM);
  const bez = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.04, 16, 64), M.gold); bez.position.z = 0.08; watch.add(bez);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.46, 64), new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.5 }));
  face.position.z = 0.081; watch.add(face);
  const hHour = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.01), M.darkPlastic); hHour.geometry.translate(0, 0.1, 0); hHour.position.z = 0.09; watch.add(hHour);
  const hMin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.32, 0.01), M.darkPlastic); hMin.geometry.translate(0, 0.16, 0); hMin.position.z = 0.095; watch.add(hMin);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 24), M.gold); crown.position.y = 0.55; watch.add(crown);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 12, 32), M.gold); bow.position.y = 0.7; watch.add(bow);
  for (let k = 0; k < 7; k++) {   // chain
    const l = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 8, 20), M.gold);
    l.position.set(0.12 + k * 0.09, 0.82 + Math.sin(k * 0.6) * 0.06, 0); l.rotation.y = k % 2 ? Math.PI / 2 : 0; watch.add(l);
  }
  shadowAll(watch); scene.add(watch);

  // ---- rivet exploded view ----
  const ex = new THREE.Group();
  const layerM = new THREE.MeshStandardMaterial({ map: cpTex, roughness: 0.95 });
  const layerA = new THREE.Mesh(new RoundedBoxGeometry(1.4, 1.0, 0.1, 4, 0.03), layerM);
  const layerB = new THREE.Mesh(new RoundedBoxGeometry(1.4, 1.0, 0.1, 4, 0.03), layerM);
  const bigHead = new THREE.Group();
  const bh = new THREE.Mesh(new THREE.SphereGeometry(0.3, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), M.copper); bh.rotation.x = Math.PI / 2; bigHead.add(bh);
  bigHead.add(Object.assign(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 16, 48), M.copper)));
  const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.6, 32), M.copper); shank.rotation.x = Math.PI / 2; shank.position.z = -0.3; bigHead.add(shank);
  const burr = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.06, 48), M.copper); burr.rotation.x = Math.PI / 2;
  ex.add(layerA, layerB, bigHead, burr);
  ex.rotation.set(0.2, -0.7, 0);
  shadowAll(ex); scene.add(ex);

  const shots = [
    { pos: v(0.3, 0.6, 8.6), look: v(0, 0.5, 0) },        // 0 panel
    { pos: v(-0.4, 0.9, 6.4), look: v(-0.45, 0.3, 0) },   // 1 coin + lighter
    { pos: v(0.6, 0.5, 8.6), look: v(0, 0.5, 0) },        // 2 sepia panel
    { pos: v(-0.4, 0.8, 6.0), look: v(-0.5, 0.45, 0) },   // 3 watch into pocket
    { pos: v(0.2, 0.3, 4.6), look: v(0, 0.3, 0) },        // 4 watch close
    { pos: v(-0.6, 0.9, 4.4), look: v(-0.75, 0.55, 0) },  // 5 rivet close
    { pos: v(0.3, 0.5, 6.0), look: v(0, 0.3, 0) },        // 6 exploded rivet
    { pos: v(0.6, 0.6, 8.6), look: v(0, 0.5, 0) },        // 7 panel final
  ];

  function update(t, i, u) {
    const pP = presence(t, [[0, 4], [5, 6], [7, 'end']]);
    show(panel, pP);
    panel.rotation.y = -0.25 + Math.sin(t * 0.4) * 0.15; panel.rotation.x = -0.05;
    const sep = i === 2 ? easeOut(u / 0.6) : i === 3 ? 1 - easeOut(u / 0.8) : 0;
    slab.material.color.copy(white).lerp(sepia, sep); coinPocket.material.color.copy(white).lerp(sepia, sep);

    // coin + lighter pop out of pocket and fall
    const cl = presence(t, [[1, 2]]);
    show(coin, cl); show(lighter, cl);
    const pocket = wp(coinPocket);
    const k = Math.min(u, 2.0);
    coin.position.set(pocket.x - 0.15 - k * 0.25, pocket.y + 0.35 + k * 1.1 - k * k * 0.9, pocket.z + 0.3);
    coin.rotation.set(k * 6, k * 3, 0);
    lighter.position.set(pocket.x + 0.25 + k * 0.3, pocket.y + 0.3 + k * 1.0 - k * k * 0.85, pocket.z + 0.35);
    lighter.rotation.set(0, k * 2, -k * 2.5);

    // watch descends into pocket, then close-up
    const wP = presence(t, [[3, 5]]);
    show(watch, wP, i === 4 ? 1.05 : 0.55);
    if (i === 3) {
      const d = easeInOut((u - 0.2) / 1.4);
      watch.position.set(pocket.x, pocket.y + 1.3 - d * 1.1, pocket.z + 0.25);
      watch.rotation.set(0, (1 - d) * 3, 0);
    } else {
      watch.position.set(0, -0.15, 0); watch.rotation.set(0.1, Math.sin(u * 1.2) * 0.5 - 0.2, 0);
    }
    hMin.rotation.z = -t * 1.2; hHour.rotation.z = -t * 0.1 - 1;

    // exploded rivet
    show(ex, presence(t, [[6, 7]]));
    const gap = i === 6 ? easeInOut((u - 0.3) / 0.8) : 0;
    layerA.position.z = 0.05 + gap * 0.25; layerB.position.z = -0.05 - gap * 0.25;
    bigHead.position.z = 0.12 + gap * 0.8; burr.position.z = -0.13 - gap * 0.8;
    ex.rotation.y = -0.7 + (i === 6 ? u * 0.15 : 0);
  }

  function rings(t, i, u) {
    if (i === 0) ring(wp(coinPocket), 150, (u - 0.6) / 0.5);
    if (i === 5) ring(wp(rivets[0]), 70, (u - 0.4) / 0.4);
    if (i === 7) { ring(wp(rivets[0]), 50, (u - 0.3) / 0.4); ring(wp(rivets[1]), 50, (u - 0.5) / 0.4); }
  }
  return { shots, update, rings };
}
