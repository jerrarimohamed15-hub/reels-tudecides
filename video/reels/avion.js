// Reel 3: el agujero de la ventanilla del avión (9 frases)
export default function (c) {
  const { THREE, scene, M, v, shadowAll, presence, show, wp, ring, canvasTex, easeOut, easeInOut } = c;

  const rrect = (w, h, r) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  };
  const WW = 1.25, WH = 1.75, WR = 0.5;

  const win = new THREE.Group(); scene.add(win);

  // frame: outer rounded rect minus the window opening
  const outer = rrect(2.0, 2.55, 0.8); outer.holes.push(rrect(WW + 0.1, WH + 0.1, WR + 0.05));
  const frame = new THREE.Mesh(new THREE.ExtrudeGeometry(outer, { depth: 0.35, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 6, curveSegments: 32 }),
    new THREE.MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.55 }));
  frame.position.z = -0.05;
  const shade = new THREE.Mesh(new THREE.ExtrudeGeometry(rrect(WW + 0.06, 0.32, 0.12), { depth: 0.04, bevelEnabled: false }),
    new THREE.MeshStandardMaterial({ color: 0xe4e1d8, roughness: 0.6 }));
  shade.position.set(0, WH / 2 - 0.12, 0.28);
  const frameG = new THREE.Group(); frameG.add(frame, shade); shadowAll(frameG); win.add(frameG);

  // sky seen through the window
  const skyTex = canvasTex(512, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3d7fd6'); gr.addColorStop(0.6, '#8fc2f2'); gr.addColorStop(1, '#e9f3fb');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 40; k++) {
      const x = r() * W, y = H * 0.55 + r() * H * 0.45, rad = 30 + r() * 70;
      const cg = g.createRadialGradient(x, y, 0, x, y, rad); cg.addColorStop(0, 'rgba(255,255,255,0.95)'); cg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = cg; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    }
  }, 712);
  const sky = new THREE.Mesh(new THREE.ShapeGeometry(rrect(WW + 0.12, WH + 0.12, WR), 32), new THREE.MeshBasicMaterial({ map: skyTex }));
  // ShapeGeometry UVs are in shape units: remap to 0..1
  { const uv = sky.geometry.attributes.uv, pos = sky.geometry.attributes.position;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, pos.getX(k) / (WW + 0.12) + 0.5, pos.getY(k) / (WH + 0.12) + 0.5); }
  sky.position.z = -0.55; win.add(sky);

  // three panes
  const paneMat = col => new THREE.MeshPhysicalMaterial({ color: col, transmission: 0.9, roughness: 0.04, thickness: 0.1, ior: 1.5,
    transparent: true, opacity: 0.32, emissive: 0x000000, clearcoat: 1 });
  const paneGeo = new THREE.ExtrudeGeometry(rrect(WW, WH, WR), { depth: 0.035, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3, curveSegments: 32 });
  const edgeGeo = new THREE.EdgesGeometry(paneGeo, 30);
  const panes = [0xdbe9ff, 0xe6fff0, 0xdbe9ff].map((col, k) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(paneGeo, paneMat(col)); g.add(m);
    const e = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); g.add(e);
    g.userData = { m, e }; win.add(g); return g;
  });
  const [outerP, midP, innerP] = panes;
  const holeM = new THREE.Mesh(new THREE.CircleGeometry(0.022, 24), new THREE.MeshBasicMaterial({ color: 0x050505 }));
  holeM.position.set(0, -0.55, 0.055); midP.add(holeM);
  const holeB = holeM.clone(); holeB.position.z = -0.02; holeB.rotation.y = Math.PI; midP.add(holeB);

  // fog on inner pane
  const fogTex = canvasTex(512, (g, W, H) => {
    let seed = 5; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(0, 0, W, H);
    for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(255,255,255,${r() * 0.5})`; g.beginPath(); g.arc(r() * W, r() * H, 2 + r() * 6, 0, 7); g.fill(); }
  });
  const fog = new THREE.Mesh(new THREE.ShapeGeometry(rrect(WW, WH, WR), 32), new THREE.MeshBasicMaterial({ map: fogTex, transparent: true, opacity: 0 }));
  { const uv = fog.geometry.attributes.uv, pos = fog.geometry.attributes.position;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, pos.getX(k) / WW + 0.5, pos.getY(k) / WH + 0.5); }
  fog.position.z = 0.06; innerP.add(fog);

  // pressure arrows (behind the outer pane) and air particles
  const arrows = [];
  for (let k = 0; k < 3; k++) {
    const a = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 16), M.air); shaft.rotation.x = Math.PI / 2; shaft.position.z = -0.25; a.add(shaft);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 20), M.air); head.rotation.x = Math.PI / 2; a.add(head);
    a.position.set(0, 0.45 - k * 0.45, 0); win.add(a); arrows.push(a);
  }
  const air = []; for (let k = 0; k < 18; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), M.air); win.add(p); air.push(p); }
  const hash = k => { const x = Math.sin(k * 91.7) * 43758.5453; return x - Math.floor(x); };

  const shots = [
    { pos: v(0.5, 0.5, 7.6), look: v(0, 0.45, 0) },     // 0 window
    { pos: v(0.2, -0.1, 3.4), look: v(0, -0.25, 0) },   // 1 the hole
    { pos: v(3.6, 1.0, 5.4), look: v(0, 0.35, 0) },     // 2 three layers (side)
    { pos: v(3.2, 0.8, 5.0), look: v(0, 0.3, 0) },      // 3 middle
    { pos: v(2.8, 0.0, 3.8), look: v(0, -0.3, 0) },   // 4 air between layers
    { pos: v(-3.4, 0.9, 5.2), look: v(0, 0.35, 0) },    // 5 outer pane
    { pos: v(2.6, 0.8, 6.4), look: v(0, 0.4, 0) },      // 6 rejoin
    { pos: v(0.4, 0.4, 6.4), look: v(0, 0.4, 0) },      // 7 fog
    { pos: v(-0.5, 0.5, 7.6), look: v(0, 0.45, 0) },    // 8 final
  ];

  function update(t, i, u) {
    win.rotation.set(0, Math.sin(t * 0.4) * 0.12, 0);
    show(frameG, presence(t, [[0, 2], [6, 'end']]));
    show(sky, presence(t, [[0, 2], [6, 'end']]));
    // separation of panes
    let gap = 0;
    if (i >= 2 && i <= 5) gap = i === 2 ? easeInOut((u - 0.3) / 0.8) : 1;
    if (i === 6) gap = 1 - easeInOut((u - 0.1) / 0.8);
    outerP.position.z = -0.12 - gap * 0.6; midP.position.z = 0; innerP.position.z = 0.12 + gap * 0.6;
    // highlights
    const pulse = 0.5 + 0.5 * Math.sin(u * 6);
    const base = [0xdbe9ff, 0xe6fff0, 0xdbe9ff];
    panes.forEach((p, k) => { const m = p.userData.m.material; m.color.setHex(base[k]); m.opacity = 0.32; m.emissive.setHex(0x000000);
      p.userData.e.material.color.setHex(0xffffff); p.userData.e.material.opacity = 0.6; });
    const hi = (p, col) => { const m = p.userData.m.material; m.color.setHex(col); m.emissive.setHex(col); m.emissiveIntensity = 0.35 + 0.35 * pulse;
      m.opacity = 0.55 + 0.15 * pulse; p.userData.e.material.color.setHex(col); p.userData.e.material.opacity = 1; };
    if (i === 3) hi(midP, 0x43e6a6);
    if (i === 5) hi(outerP, 0xff9a3a);
    arrows.forEach((a, k) => {
      const on = i === 5 ? easeOut((u - 0.3 - k * 0.1) / 0.4) : 0;
      a.visible = on > 0.01; a.scale.setScalar(1.6 * Math.max(on, 0.001));
      a.position.z = outerP.position.z + 0.42 + Math.sin(u * 6 + k) * 0.06;   // pushes outward from inside the cabin? arrows sit inside, pointing out
      a.rotation.y = Math.PI;   // point toward -z (outside)
    });
    // air through the hole (between middle gaps)
    air.forEach((p, k) => {
      const on = i === 4 && u > 0.2;
      p.visible = on;
      if (!on) return;
      const ph = (u * 0.6 + hash(k)) % 1;
      p.position.set((hash(k + 2) - 0.5) * 0.12, -0.55 + (hash(k + 5) - 0.5) * 0.12, 0.6 - ph * 1.2);
    });
    // fog clears
    fog.material.opacity = i === 7 ? 0.85 * (1 - easeInOut((u - 0.4) / 1.2)) : 0;
  }

  function rings(t, i, u) {
    if (i === 0) ring(wp(holeM), 50, (u - 0.8) / 0.4);
    if (i === 1) ring(wp(holeM), 90, (u - 0.1) / 0.4);
    if (i === 3) ring(wp(holeM), 45, (u - 0.4) / 0.4);
    if (i === 8) ring(wp(holeM), 50, (u - 0.3) / 0.4);
  }
  return { shots, update, rings };
}
