// =========================================================================
// 精细戴森巨构与深空奇观 3D 建模与实时动画（9 种）
// =========================================================================
window.DG = window.DG || {};
DG.models = DG.models || {};

DG.models.spawnDyson = function (id, idx, ctx) {
  const { STAR_POS, MAT, megaRoot, getModelGroup, animatedItems } = ctx;
  const g = getModelGroup(id, megaRoot);

  switch (id) {
    case 'dyson_node': {
      const pivot = new THREE.Group();
      pivot.rotation.y = (idx * Math.PI * 2) / 20;
      const node = new THREE.Group();
      const plate = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.09, 3), MAT.gold);
      plate.rotation.z = Math.PI / 2;
      const radiator = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.06), MAT.darkSteel);
      radiator.position.x = 0.16;
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), MAT.cyanGlow);
      node.add(plate, radiator, core);
      node.position.set(10.6, (idx % 3 - 1) * 0.55, 0);
      pivot.add(node);
      g.add(pivot);
      animatedItems.push({ type: 'orbitY', obj: pivot, speed: 0.08 });
      animatedItems.push({ type: 'sunTrack', obj: node, speed: 1.1, phase: idx });
      break;
    }

    case 'dyson_ring_inner': {
      const ring = new THREE.Group();
      const main = new THREE.Mesh(new THREE.TorusGeometry(11.6, 0.24, 14, 128), MAT.gold);
      main.rotation.x = Math.PI / 2;
      const rail2 = new THREE.Mesh(new THREE.TorusGeometry(11.95, 0.1, 10, 128), MAT.darkSteel);
      rail2.rotation.x = Math.PI / 2;
      const innerGlow = new THREE.Mesh(new THREE.TorusGeometry(11.2, 0.085, 8, 128), MAT.cyanGlow);
      innerGlow.rotation.x = Math.PI / 2;
      ring.add(main, rail2, innerGlow);
      for (let s = 0; s < 24; s++) {
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.42), MAT.darkSteel);
        const a = (s / 24) * Math.PI * 2;
        pylon.position.set(Math.cos(a) * 11.6, 0, Math.sin(a) * 11.6);
        pylon.rotation.y = -a;
        ring.add(pylon);
      }
      // Racing golden energy packets along the inner ring
      const packets = new THREE.Group();
      for (let p = 0; p < 12; p++) {
        const a = (p / 12) * Math.PI * 2;
        const pk = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        pk.position.set(Math.cos(a) * 11.2, 0, Math.sin(a) * 11.2);
        packets.add(pk);
      }
      ring.add(packets);
      ring.rotation.x = 0.24;
      g.add(ring);
      animatedItems.push({ type: 'orbitY', obj: ring, speed: 0.055 });
      animatedItems.push({ type: 'orbitY', obj: packets, speed: 0.55 });
      break;
    }

    case 'dyson_ring_outer': {
      const ring = new THREE.Group();
      const main = new THREE.Mesh(new THREE.TorusGeometry(14.5, 0.34, 14, 128), MAT.gold);
      main.rotation.x = Math.PI / 2;
      const accent = new THREE.Mesh(new THREE.TorusGeometry(14.95, 0.1, 8, 128), MAT.orangeGlow);
      accent.rotation.x = Math.PI / 2;
      const truss = new THREE.Mesh(new THREE.TorusGeometry(14.1, 0.09, 6, 64), MAT.darkSteel);
      truss.rotation.x = Math.PI / 2;
      ring.add(main, accent, truss);
      for (let s = 0; s < 28; s++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.55, 0.52), MAT.gold);
        const a = (s / 28) * Math.PI * 2;
        fin.position.set(Math.cos(a) * 14.5, 0, Math.sin(a) * 14.5);
        fin.rotation.y = -a;
        ring.add(fin);
        if (s % 4 === 0) {
          const tip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), MAT.cyanGlow);
          tip.position.set(Math.cos(a) * 14.5, 0.9, Math.sin(a) * 14.5);
          ring.add(tip);
          animatedItems.push({ type: 'blink', obj: tip, speed: 3.0, phase: s });
        }
      }
      ring.rotation.z = -0.38;
      g.add(ring);
      animatedItems.push({ type: 'orbitY', obj: ring, speed: -0.04 });
      break;
    }

    case 'dyson_swarm': {
      const swarm = new THREE.Group();
      const sailGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.02, 6);
      for (let s = 0; s < 180; s++) {
        const r = 12.6 + (Math.random() - 0.5) * 4.8;
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.5) * 1.15;
        const sail = new THREE.Mesh(sailGeo, s % 4 === 0 ? MAT.cyanGlow : MAT.gold);
        sail.position.set(r * Math.cos(phi) * Math.cos(theta), r * Math.sin(phi), r * Math.cos(phi) * Math.sin(theta));
        sail.lookAt(0, 0, 0);
        sail.rotateX(Math.PI / 2);
        swarm.add(sail);
      }
      g.add(swarm);
      animatedItems.push({ type: 'orbitY', obj: swarm, speed: 0.075 });
      break;
    }

    case 'star_lifter': {
      const dir = STAR_POS.clone().normalize();
      const dist = STAR_POS.length();
      const beamLen = dist - 5.5;
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const stream = new THREE.Group();
      stream.quaternion.copy(q);
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.72, beamLen, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })
      );
      beam.position.y = beamLen / 2 + 5;
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.22, beamLen, 10, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending })
      );
      core.position.y = beamLen / 2 + 5;
      stream.add(beam, core);

      // Animated siphon pulse rings rushing from star down to Dyson ring
      for (let r = 0; r < 5; r++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.65, 0.07, 8, 24),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending })
        );
        ring.rotation.x = Math.PI / 2;
        stream.add(ring);
        animatedItems.push({ type: 'siphonRing', obj: ring, startY: beamLen + 4, endY: 11, speed: 0.55, phase: r * 0.2 });
      }
      g.add(stream);
      break;
    }

    case 'matrioshka_shell': {
      const s1 = new THREE.Mesh(
        new THREE.IcosahedronGeometry(17.2, 2),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true, transparent: true, opacity: 0.22 })
      );
      const s2 = new THREE.Mesh(
        new THREE.DodecahedronGeometry(19.0, 1),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.16 })
      );
      const s3 = new THREE.Mesh(
        new THREE.IcosahedronGeometry(20.6, 1),
        new THREE.MeshBasicMaterial({ color: 0xfde047, wireframe: true, transparent: true, opacity: 0.11 })
      );
      g.add(s1, s2, s3);
      animatedItems.push({ type: 'orbitY', obj: s1, speed: 0.025 });
      animatedItems.push({ type: 'orbitY', obj: s2, speed: -0.02 });
      animatedItems.push({ type: 'spinX', obj: s3, speed: 0.015 });
      break;
    }

    case 'warp_beacon': {
      const gate = new THREE.Group();
      gate.position.set(-16.5, 4.5, -5.5);
      gate.lookAt(0, 0, 0);
      const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.36, 12, 64), MAT.darkSteel);
      const innerRunes = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.14, 10, 64), MAT.purpleGlow);
      // 8 chevron locking pylons
      for (let c = 0; c < 8; c++) {
        const a = (c / 8) * Math.PI * 2;
        const chev = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 4), MAT.gold);
        chev.position.set(Math.cos(a) * 2.85, Math.sin(a) * 2.85, 0);
        chev.rotation.z = a + Math.PI / 2;
        gate.add(chev);
      }
      // Swirling wormhole shader vortex
      const vortexMat = new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        uniforms: { uTime: { value: 0 } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `
          varying vec2 vUv;
          uniform float uTime;
          void main(){
            vec2 p = vUv - 0.5;
            float r = length(p) * 2.0;
            float a = atan(p.y, p.x);
            float swirl = sin(a * 6.0 - r * 14.0 + uTime * 3.8) * 0.5 + 0.5;
            float glow = (1.0 - smoothstep(0.65, 1.0, r)) * (0.35 + swirl * 0.65);
            vec3 col = mix(vec3(0.49, 0.23, 0.93), vec3(0.22, 0.74, 0.97), swirl);
            gl_FragColor = vec4(col, glow * 0.85);
          }
        `
      });
      const vortex = new THREE.Mesh(new THREE.CircleGeometry(2.34, 48), vortexMat);
      gate.add(outerRing, innerRunes, vortex);
      g.add(gate);
      animatedItems.push({ type: 'spinZ', obj: innerRunes, speed: 1.6 });
      animatedItems.push({ type: 'shaderTime', mat: vortexMat });
      break;
    }

    case 'kugelblitz_core': {
      const bh = new THREE.Group();
      bh.position.set(14.5, -5.8, -6.5);
      const hole = new THREE.Mesh(new THREE.SphereGeometry(1.42, 32, 32), new THREE.MeshBasicMaterial({ color: 0x000000 }));
      const disk1 = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.36, 10, 64), new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.88 }));
      disk1.rotation.x = Math.PI / 2.3;
      const disk2 = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.2, 8, 64), new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.55 }));
      disk2.rotation.x = Math.PI / 2.3;
      const photonRing = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.12, 10, 48), new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9 }));
      // Twin polar relativistic jets
      const jetMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      const jetTop = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.08, 6.2, 12, 1, true), jetMat);
      jetTop.position.y = 4.2;
      const jetBot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.45, 6.2, 12, 1, true), jetMat);
      jetBot.position.y = -4.2;
      bh.add(hole, disk1, disk2, photonRing, jetTop, jetBot);
      g.add(bh);
      animatedItems.push({ type: 'spinZ', obj: disk1, speed: 2.0 });
      animatedItems.push({ type: 'spinZ', obj: disk2, speed: -1.4 });
      animatedItems.push({ type: 'pulseOpacity', mat: jetMat, base: 0.35, amp: 0.2, speed: 3.0 });
      break;
    }

    case 'ascension_ark': {
      const ark = new THREE.Group();
      ark.position.set(0, 12.2, -10.5);
      const hull = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), MAT.white);
      hull.scale.set(0.75, 0.72, 3.3);
      const prow = new THREE.Mesh(new THREE.ConeGeometry(0.72, 2.2, 6), MAT.gold);
      prow.rotation.x = Math.PI / 2; prow.position.z = 2.9;
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.14, 10, 48), MAT.gold);
      ring1.rotation.x = Math.PI / 2;
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.09, 8, 48), MAT.cyanGlow);
      ring2.rotation.z = Math.PI / 3;
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 16), MAT.cyanGlow);
      const trail = new THREE.Mesh(
        new THREE.ConeGeometry(0.62, 3.8, 12, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })
      );
      trail.rotation.x = -Math.PI / 2; trail.position.z = -3.8;
      ark.add(hull, prow, ring1, ring2, core, trail);
      g.add(ark);
      animatedItems.push({ type: 'spinY', obj: ring1, speed: 0.85 });
      animatedItems.push({ type: 'spinX', obj: ring2, speed: -0.65 });
      animatedItems.push({ type: 'bob', obj: ark, baseY: 12.2, amp: 0.65, speed: 1.0, phase: 0 });
      break;
    }
  }
};
