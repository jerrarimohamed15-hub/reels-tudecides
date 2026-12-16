// Reel 2: los agujeros del boli (8 frases)
export default function (c) {
  const { THREE, RoundedBoxGeometry, scene, M, v, shadowAll, presence, show, wp, ring, easeOut, easeInOut } = c;

  const blue = new THREE.MeshPhysicalMaterial({ color: 0x1746c9, roughness: 0.25, clearcoat: 0.8 });
  const clear = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.92, roughness: 0.08, thickness: 0.2, ior: 1.45, transparent: true, opacity: 0.55 });
  const hole = new THREE.MeshBasicMaterial({ color: 0x020203 });
  const ink = new THREE.MeshStandardMaterial({ color: 0x1b3fd0, roughness: 0.3, emissive: 0x0a1f80, emissiveIntensity: 0.3 });

  // ---- cap (axis = y, opening at bottom, closed top with a hole) ----
  function makeCap() {
    const g = new THREE.Group();
    const pts = [];   // lathe profile: thin shell
    pts.push(new THREE.Vector2(0.14, -0.55), new THREE.Vector2(0.16, -0.55), new THREE.Vector2(0.16, 0.45),
      new THREE.Vector2(0.14, 0.55), new THREE.Vector2(0.035, 0.56), new THREE.Vector2(0.035, 0.5), new THREE.Vector2(0.12, 0.49), new THREE.Vector2(0.14, -0.55));
    const shell = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), blue); g.add(shell);
    const holeDisc = new THREE.Mesh(new THREE.CircleGeometry(0.036, 32), hole); holeDisc.rotation.x = -Math.PI / 2; holeDisc.position.y = 0.552; g.add(holeDisc);
    const clip = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.85, 0.05, 3, 0.02), blue); clip.position.set(0, 0.05, 0.2); g.add(clip);
    const clipTop = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.08, 0.1, 3, 0.02), blue); clipTop.position.set(0, 0.46, 0.16); g.add(clipTop);
    g.userData = { shell, clip, clipTop, hole: holeDisc };
    shadowAll(g); return g;
  }

  // ---- pen body (axis = y) ----
  const pen = new THREE.Group();
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.4, 6, 1), clear); pen.add(barrel);
  const inkTube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.2, 24), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, roughness: 0.1, transparent: true, opacity: 0.5 }));
  pen.add(inkTube);
  const inkCol = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 24), ink); inkCol.position.y = -0.35; pen.add(inkCol);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.06, 0.4, 6), M.white); cone.position.y = -1.4; pen.add(cone);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.015, 0.16, 24), M.chrome); tip.position.y = -1.68; pen.add(tip);
  const plug = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 24), blue); plug.position.y = 1.24; pen.add(plug);
  const sideHole = new THREE.Mesh(new THREE.CircleGeometry(0.03, 24), hole);
  sideHole.position.set(0, 0.55, 0.131); pen.add(sideHole);   // on a flat face of the hexagon
  const penCap = makeCap(); penCap.position.y = -1.05; penCap.rotation.x = Math.PI; pen.add(penCap);
  shadowAll(pen); scene.add(pen);

  // ---- big cap for close-ups ----
  const cap = makeCap(); scene.add(cap);

  // ---- throat tube (stylised) + air particles ----
  const throat = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 3.4, 64, 1, true),
    new THREE.MeshPhysicalMaterial({ color: 0xffb0a0, transmission: 0.8, roughness: 0.2, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
  throat.add(tube);
  for (const y of [-1.7, 1.7]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 12, 64), M.white); r.rotation.x = Math.PI / 2; r.position.y = y; throat.add(r); }
  scene.add(throat);
  const air = [];
  for (let k = 0; k < 26; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), M.air); air.push(p); scene.add(p); }
  const hash = k => { const x = Math.sin(k * 127.1) * 43758.5453; return x - Math.floor(x); };

  const shots = [
    { pos: v(0.6, 0.9, 5.6), look: v(0, 0.35, 0) },      // 0 cap
    { pos: v(-0.5, 0.4, 5.2), look: v(0, 0.3, 0) },      // 1 chewing
    { pos: v(0.4, 0.6, 9.5), look: v(0, 0.3, 0) },       // 2 swallowed: throat
    { pos: v(0.0, 0.3, 6.0), look: v(0, 0.2, 0) },       // 3 air through hole
    { pos: v(0.8, 0.8, 6.0), look: v(0, 0.35, 0) },      // 4 exploded cap
    { pos: v(-0.4, 0.4, 9.6), look: v(0, 0.55, 0) },     // 5 whole pen
    { pos: v(0.3, 0.6, 5.0), look: v(0, 0.75, 0) },      // 6 side hole, pressure
    { pos: v(0.5, 0.5, 9.8), look: v(0, 0.5, 0) },       // 7 both holes
  ];

  function update(t, i, u) {
    // big cap: sentences 0,1 and 3,4 (inside the throat during 2-3)
    const cP = presence(t, [[0, 5]]);
    show(cap, cP, 1.5);
    const exp = i === 4 ? easeInOut((u - 0.2) / 0.7) : 0;
    cap.userData.clip.position.z = 0.2 + exp * 0.5; cap.userData.clipTop.position.z = 0.16 + exp * 0.5;
    if (i <= 1) {
      cap.position.set(0, 0.2, 0);
      cap.rotation.set(0.35, t * 0.6, 0.15);
      if (i === 1) { const ch = Math.max(0, Math.sin(u * 9)); cap.scale.x *= 1 - ch * 0.06; cap.scale.z *= 1 - ch * 0.06; cap.rotation.z = 0.15 + ch * 0.05; }
    } else if (i === 2 || i === 3) {
      const d = i === 2 ? easeInOut((u - 0.2) / 1.6) : 1;
      cap.position.set(0, 1.5 - d * 1.5, 0);
      cap.rotation.set(Math.PI * (1 - d) * 0.5, t * 0.4, 0);
      cap.scale.setScalar(0.62 * cP);
    } else {
      cap.position.set(0, 0.2, 0); cap.rotation.set(0.45, -0.5 + u * 0.25, 0);
    }
    show(throat, presence(t, [[2, 4]]), 1);

    // air through the cap hole (sentence 3) and through side hole (sentence 6)
    air.forEach((p, k) => {
      let vis = false;
      if (i === 3) {
        const ph = (u * 0.9 + hash(k)) % 1;
        const r = 0.03 * hash(k + 9);
        p.position.set(Math.sin(k) * r, -1.2 + ph * 2.6, Math.cos(k) * r);
        vis = u > 0.3;
      }
      if (i === 6) {
        const ph = (u * 0.7 + hash(k)) % 1;
        const s = wp(sideHole);
        p.position.set(s.x + (ph - 0.5) * 0.9 * (k % 2 ? 1 : -1) * 0.2, s.y + (hash(k + 3) - 0.5) * 0.08, s.z + 0.5 - ph * 0.9);
        vis = u > 0.3 && k < 14;
      }
      p.visible = vis;
    });

    // whole pen
    const pP = presence(t, [[5, 'end']]);
    show(pen, pP);
    pen.position.set(0, 0.35, 0);
    pen.rotation.set(0.12, -0.25 + Math.sin(t * 0.5) * 0.25, i === 7 ? 0.0 : 0.08);
    inkCol.scale.y = 1; inkCol.position.y = -0.35 + (i === 6 ? Math.sin(u * 3) * 0.01 : 0);
    penCap.visible = i === 7;
  }

  function rings(t, i, u) {
    if (i === 0) ring(wp(cap.userData.hole), 70, (u - 0.6) / 0.5);
    if (i === 3) ring(wp(cap.userData.hole), 55, (u - 0.2) / 0.4);
    if (i === 4) ring(wp(cap.userData.hole), 60, (u - 0.8) / 0.4);
    if (i === 5) ring(wp(sideHole), 55, (u - 0.6) / 0.4);
    if (i === 6) ring(wp(sideHole), 80, (u - 0.1) / 0.4);
    if (i === 7) { ring(wp(sideHole), 45, (u - 0.2) / 0.4); ring(wp(penCap.userData.hole), 45, (u - 0.5) / 0.4); }
  }
  return { shots, update, rings };
}
