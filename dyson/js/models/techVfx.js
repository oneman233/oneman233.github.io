// =========================================================================
// 全部 8 项科技倍增专属 3D 特效模块
// =========================================================================
window.DG = window.DG || {};
DG.models = DG.models || {};

DG.models.applyTechVFX = function (id, ctx) {
  const { PLANET_RADIUS, STAR_POS, MAT, orbitRoot, planetRoot, megaRoot, atmoMat, clickDrones, techVfxApplied, techVfxGroups, animatedItems } = ctx;
  if (techVfxApplied[id]) return;
  techVfxApplied[id] = true;

  if (id === 'auto_clicker') {
    if (clickDrones.length > 0) return;
    for (let i = 0; i < 4; i++) {
      const dg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), MAT.gold);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 6, 16), MAT.cyanGlow);
      ring.rotation.x = Math.PI / 2;
      dg.add(body, ring);
      dg.userData = { angle: (i * Math.PI) / 2, radius: 4.1, speed: 1.6 + i * 0.2, yOff: (i % 2 === 0 ? 0.8 : -0.8) };
      orbitRoot.add(dg);
      clickDrones.push(dg);
    }
    return;
  }

  const g = new THREE.Group();
  techVfxGroups[id] = g;

  if (id === 'plasma_tools') {
    const count = 110;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.15;
      const r = PLANET_RADIUS * (1.16 + Math.random() * 0.15);
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.72;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      color: 0xf97316, size: 0.14, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    pts.rotation.z = 0.28;
    g.add(pts);
    orbitRoot.add(g);
    animatedItems.push({ type: 'orbitY', obj: pts, speed: 0.58 });
  } else if (id === 'ai_logistics') {
    const nodeCount = 12;
    const nodePositions = [];
    for (let i = 0; i < nodeCount; i++) {
      const a = (i / nodeCount) * Math.PI * 2;
      const r = 5.05 + (i % 2 === 0 ? 0.35 : -0.25);
      const y = Math.sin(a * 3) * 1.15;
      const v = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      nodePositions.push(v);
      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), MAT.cyanGlow);
      node.position.copy(v);
      g.add(node);
    }
    const linePts = [];
    for (let i = 0; i < nodeCount; i++) {
      const next = (i + 1) % nodeCount;
      const cross = (i + 4) % nodeCount;
      linePts.push(nodePositions[i], nodePositions[next], nodePositions[i], nodePositions[cross]);
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
    const lineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending });
    g.add(new THREE.LineSegments(lineGeo, lineMat));
    orbitRoot.add(g);
    animatedItems.push({ type: 'orbitY', obj: g, speed: -0.22 });
    animatedItems.push({ type: 'pulseOpacity', mat: lineMat, base: 0.34, amp: 0.2, speed: 2.6 });
  } else if (id === 'nano_assembly') {
    const count = 260;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const c1 = new THREE.Color(0x34d399), c2 = new THREE.Color(0x22d3ee);
    for (let i = 0; i < count; i++) {
      const r = PLANET_RADIUS * (1.065 + Math.random() * 0.11);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
      const c = i % 2 === 0 ? c1 : c2;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 0.095, vertexColors: true, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    g.add(pts);
    planetRoot.add(g);
    animatedItems.push({ type: 'orbitY', obj: pts, speed: 0.34 });
  } else if (id === 'zero_g_forging') {
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(6.95, 0.048, 8, 96), ringMat);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spark = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), MAT.orangeGlow);
      spark.position.set(Math.cos(a) * 6.95, 0, Math.sin(a) * 6.95);
      g.add(spark);
      animatedItems.push({ type: 'blink', obj: spark, speed: 5.0, phase: i });
    }
    g.rotation.z = -0.35;
    orbitRoot.add(g);
    animatedItems.push({ type: 'orbitY', obj: g, speed: 0.38 });
    animatedItems.push({ type: 'pulseOpacity', mat: ringMat, base: 0.38, amp: 0.22, speed: 3.4 });
  } else if (id === 'stellar_optics') {
    const dir = STAR_POS.clone().normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const lensMat = new THREE.MeshBasicMaterial({
      color: 0xfde047, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
    });
    [13.5, 19.5].forEach((dist, idx) => {
      const lg = new THREE.Group();
      lg.position.copy(dir.clone().multiplyScalar(dist));
      lg.quaternion.copy(q);
      const hex = new THREE.Mesh(new THREE.RingGeometry(1.4 + idx * 0.45, 2.25 + idx * 0.55, 6), lensMat);
      hex.rotation.x = Math.PI / 2;
      const frame = new THREE.Mesh(new THREE.TorusGeometry(2.3 + idx * 0.55, 0.08, 6, 6), MAT.gold);
      frame.rotation.x = Math.PI / 2;
      lg.add(hex, frame);
      g.add(lg);
      animatedItems.push({ type: 'spinY', obj: frame, speed: idx === 0 ? 0.6 : -0.45 });
    });
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
    });
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 2.6, 12.0, 6, 1, true), coneMat);
    cone.position.copy(dir.clone().multiplyScalar(13.5));
    cone.quaternion.copy(q);
    g.add(cone);
    megaRoot.add(g);
    animatedItems.push({ type: 'pulseOpacity', mat: coneMat, base: 0.12, amp: 0.07, speed: 1.8 });
  } else if (id === 'dark_matter_tap') {
    const count = 340;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const p1 = new THREE.Color(0xa855f7), p2 = new THREE.Color(0x6366f1);
    for (let i = 0; i < count; i++) {
      const r = 8.4 + Math.random() * 5.8;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 1.45;
      pos[i * 3 + 2] = Math.sin(a) * r;
      const c = i % 3 === 0 ? p2 : p1;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const vortex = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 0.22, vertexColors: true, transparent: true, opacity: 0.74, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending });
    const halo = new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.08, 8, 96), ringMat);
    halo.rotation.x = Math.PI / 2;
    g.add(vortex, halo);
    g.rotation.x = 0.28;
    megaRoot.add(g);
    animatedItems.push({ type: 'orbitY', obj: vortex, speed: -0.15 });
    animatedItems.push({ type: 'pulseOpacity', mat: ringMat, base: 0.22, amp: 0.12, speed: 2.2 });
  } else if (id === 'kardashev_burst') {
    atmoMat.uniforms.glowColor.value.setHex(0xfbbf24);
    const r1Mat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.44, blending: THREE.AdditiveBlending });
    const r2Mat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.36, blending: THREE.AdditiveBlending });
    const h1 = new THREE.Mesh(new THREE.TorusGeometry(15.8, 0.14, 10, 128), r1Mat);
    h1.rotation.x = Math.PI / 2;
    const h2 = new THREE.Mesh(new THREE.TorusGeometry(16.6, 0.11, 10, 128), r2Mat);
    h2.rotation.z = Math.PI / 3;
    g.add(h1, h2);
    megaRoot.add(g);
    animatedItems.push({ type: 'orbitY', obj: h1, speed: 0.12 });
    animatedItems.push({ type: 'orbitY', obj: h2, speed: -0.1 });
    animatedItems.push({ type: 'pulseOpacity', mat: r1Mat, base: 0.32, amp: 0.22, speed: 2.4 });
  }
};
