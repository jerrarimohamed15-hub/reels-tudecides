// Reel 5: los puntos negros del parabrisas (7 frases)
export default function (c) {
  const { THREE, scene, M, v, shadowAll, presence, show, wp, ring, canvasTex, easeOut, easeInOut } = c;

  const GW = 2.3, GH = 1.3;
  // curved, trapezoid windshield geometry
  function shieldGeo(offset = 0) {
    const g = new THREE.PlaneGeometry(GW, GH, 48, 24);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      let x = p.getX(k), y = p.getY(k);
      const f = 1 - 0.16 * ((y + GH / 2) / GH);     // narrower at the top
      x *= f;
      const z = -0.28 * Math.pow(x / (GW / 2), 2) + offset;
      p.setXYZ(k, x, y, z);
    }
    g.computeVertexNormals(); return g;
  }
  const shield = new THREE.Group(); scene.add(shield);
  const glass = new THREE.Mesh(shieldGeo(0), new THREE.MeshPhysicalMaterial({ color: 0xd8f0f4, transmission: 0.8, roughness: 0.04,
    thickness: 0.05, transparent: true, opacity: 0.62, clearcoat: 1, side: THREE.DoubleSide, emissive: 0x000000, depthWrite: false }));
  glass.renderOrder = 1;
  shield.add(glass);

  // frit: black band + halftone dots fading inward
  const TW = 1024, TH = 580, BAND = 52, ZONE = 90;
  const fritTex = canvasTex(TW, (g, W, H) => {
    g.clearRect(0, 0, W, H); g.fillStyle = '#060606';
    g.fillRect(0, 0, W, BAND); g.fillRect(0, H - BAND, W, BAND); g.fillRect(0, 0, BAND, H); g.fillRect(W - BAND, 0, BAND, H);
    const step = 13;
    for (let x = step / 2; x < W; x += step) for (let y = step / 2; y < H; y += step) {
      const d = Math.min(x, y, W - x, H - y) - BAND;
      if (d < 0 || d > ZONE) continue;
      const r = 6.2 * (1 - d / ZONE);
      if (r < 0.6) continue;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
  }, TH);
  const frit = new THREE.Mesh(shieldGeo(0.004), new THREE.MeshStandardMaterial({ map: fritTex, transparent: true, alphaTest: 0.4, roughness: 0.85, envMapIntensity: 0.15,
    side: THREE.DoubleSide, emissive: 0x000000 }));
  frit.renderOrder = 2;
  shield.add(frit);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(shieldGeo(0), 25), new THREE.LineBasicMaterial({ color: 0x9fb7bb }));
  shield.add(edge);

  // heat map overlays (patchy -> uniform)
  const heat = (uniform) => canvasTex(512, (g, W, H) => {
    if (uniform) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ff9a3a'); gr.addColorStop(1, '#ffb347'); g.fillStyle = gr; g.fillRect(0, 0, W, H); return; }
    g.fillStyle = '#2b62ff'; g.fillRect(0, 0, W, H);
    let seed = 9; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 9; k++) {
      const x = r() * W, y = r() * H, rad = 40 + r() * 90;
      const cg = g.createRadialGradient(x, y, 0, x, y, rad); cg.addColorStop(0, '#ff2a1a'); cg.addColorStop(0.5, 'rgba(255,200,40,0.8)'); cg.addColorStop(1, 'rgba(255,200,40,0)');
      g.fillStyle = cg; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    }
    g.fillStyle = '#ff2a1a'; g.fillRect(0, 0, W, 26); g.fillRect(0, H - 26, W, 26);
  });
  const heatA = new THREE.Mesh(shieldGeo(0.008), new THREE.MeshBasicMaterial({ map: heat(false), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  const heatB = new THREE.Mesh(shieldGeo(0.009), new THREE.MeshBasicMaterial({ map: heat(true), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  heatA.renderOrder = 3; heatB.renderOrder = 4;
  shield.add(heatA, heatB);

  // marker anchors (local coords on the shield)
  const anchorAt = (uu, vv) => {   // uv -> local position on curved surface
    const y = (vv - 0.5) * GH; let x = (uu - 0.5) * GW; x *= 1 - 0.16 * ((y + GH / 2) / GH);
    const o = new THREE.Object3D(); o.position.set(x, y, -0.28 * Math.pow(x / (GW / 2), 2) + 0.01); shield.add(o); return o;
  };
  const dotsA = anchorAt(0.14, 0.17);      // dot gradient, lower left
  const bandA = anchorAt(0.5, 0.045);      // bottom band
  const glueA = new THREE.Object3D();
  const rayTargets = [0, 1, 2, 3, 4].map(k => anchorAt(0.12 + k * 0.19, 0.04));

  // body flange + glue bead (revealed when the glass lifts)
  const body = new THREE.Group(); scene.add(body);
  const outerS = new THREE.Shape(); const ow = GW + 0.25, oh = GH + 0.25;
  outerS.moveTo(-ow / 2, -oh / 2); outerS.lineTo(ow / 2, -oh / 2); outerS.lineTo(ow / 2 * 0.86, oh / 2); outerS.lineTo(-ow / 2 * 0.86, oh / 2); outerS.lineTo(-ow / 2, -oh / 2);
  const iw = GW - 0.35, ih = GH - 0.35; const hole = new THREE.Path();
  hole.moveTo(-iw / 2, -ih / 2); hole.lineTo(iw / 2, -ih / 2); hole.lineTo(iw / 2 * 0.86, ih / 2); hole.lineTo(-iw / 2 * 0.86, ih / 2); hole.lineTo(-iw / 2, -ih / 2);
  outerS.holes.push(hole);
  const flange = new THREE.Mesh(new THREE.ExtrudeGeometry(outerS, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }),
    new THREE.MeshPhysicalMaterial({ color: 0xb3141c, metalness: 0.4, roughness: 0.3, clearcoat: 1 }));
  flange.position.z = -0.42; body.add(flange);
  const bw = GW - 0.12, bh = GH - 0.12;
  const beadPts = [[-bw / 2, -bh / 2], [bw / 2, -bh / 2], [bw / 2 * 0.86, bh / 2], [-bw / 2 * 0.86, bh / 2]].map(([x, y]) => new THREE.Vector3(x, y, -0.3));
  const bead = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(beadPts, true, 'catmullrom', 0.05), 200, 0.04, 12, true),
    new THREE.MeshStandardMaterial({ color: 0xe0a030, roughness: 0.35, emissive: 0x3a2000 }));
  body.add(bead);
  glueA.position.set(-bw / 4, -bh / 2, -0.3); body.add(glueA);
  shadowAll(body);

  // sun + UV rays
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 16), new THREE.MeshBasicMaterial({ color: 0xffd34d }));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 16), new THREE.MeshBasicMaterial({ color: 0xffc040, transparent: true, opacity: 0.25 }));
  sun.add(halo); scene.add(sun);
  const rays = [];
  for (let k = 0; k < 5; k++) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), new THREE.MeshBasicMaterial({ color: 0xc58bff }));
    scene.add(r); rays.push(r);
  }

  const shots = [
    { pos: v(0.6, 1.0, 8.0), look: v(0, 0.35, 0) },      // 0 windshield
    { pos: v(0.3, -0.2, 3.0), look: v(0, -0.45, 0) },    // 1 band close
    { pos: v(-0.5, 0.8, 7.2), look: v(0, 0.35, 0) },     // 2 baked
    { pos: v(0.8, 2.2, 7.6), look: v(0, 0.4, 0) },       // 3 lift: glue
    { pos: v(-0.3, 1.2, 10.6), look: v(0.3, 0.75, 0) },   // 4 sun + rays
    { pos: v(-0.9, -0.3, 2.8), look: v(-0.75, -0.35, 0) },// 5 dots close
    { pos: v(0.4, 0.9, 7.8), look: v(0, 0.35, 0) },      // 6 heat map
  ];

  function update(t, i, u) {
    shield.rotation.set(-0.35, Math.sin(t * 0.4) * 0.18, 0);
    body.rotation.copy(shield.rotation);
    const lift = i === 3 ? easeInOut((u - 0.2) / 0.8) : i === 4 ? 1 - easeInOut((u - 0.1) / 0.7) : 0;
    shield.position.set(0, lift * 1.0, lift * 0.6);
    show(body, presence(t, [[3, 5]]));
    body.position.set(0, 0, 0);

    // baked: glow orange
    const hot = i === 2 ? Math.sin(Math.min(1, u / 2.4) * Math.PI) : 0;
    glass.material.emissive.setHex(0xff5a10); glass.material.emissiveIntensity = hot * 1.4;
    frit.material.emissive.setHex(0xff3a00); frit.material.emissiveIntensity = hot * 0.6;

    // sun + UV rays hitting the band
    const sP = presence(t, [[4, 5]]);
    show(sun, sP); sun.position.set(1.35, 2.0, 1.0);
    rays.forEach((r, k) => {
      const on = i === 4 && u > 0.6;
      r.visible = on; if (!on) return;
      const tp = wp(rayTargets[k]), sp = sun.position.clone();
      const ph = Math.min(1, (u - 0.6 - k * 0.08) / 0.5); if (ph <= 0) { r.visible = false; return; }
      const end = sp.clone().lerp(tp, ph);
      const mid = sp.clone().add(end).multiplyScalar(0.5);
      r.position.copy(mid); r.scale.set(1, Math.max(0.001, sp.distanceTo(end)), 1);
      r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(sp).normalize());
    });

    // heat map
    heatA.material.opacity = i === 6 ? 0.75 * (1 - easeInOut((u - 0.9) / 0.9)) * easeOut(u / 0.4) : 0;
    heatB.material.opacity = i === 6 ? 0.7 * easeInOut((u - 0.9) / 0.9) : 0;
  }

  function rings(t, i, u) {
    if (i === 0) ring(wp(dotsA), 75, (u - 0.6) / 0.5);
    if (i === 1) ring(wp(bandA), 110, (u - 0.3) / 0.4);
    if (i === 3) ring(wp(glueA), 60, (u - 1.0) / 0.4);
    if (i === 5) ring(wp(dotsA), 150, (u - 0.2) / 0.4);
  }
  return { shots, update, rings };
}
