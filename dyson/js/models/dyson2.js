// =========================================================================
// 扩展精细戴森巨构与宇宙奇观 3D 建模（新增 10 种，合计 19 种深空巨构）
// =========================================================================
window.DG = window.DG || {};
DG.models = DG.models || {};

DG.models.spawnDyson2 = function (id, idx, ctx) {
  const { STAR_POS, MAT, megaRoot, getModelGroup, animatedItems } = ctx;
  const g = getModelGroup(id, megaRoot);

  switch (id) {
    case 'shkadov_thruster': {
      const mirror = new THREE.Mesh(
        new THREE.SphereGeometry(9.2, 32, 16, 0, Math.PI * 0.75, Math.PI * 0.25, Math.PI * 0.5),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.92, roughness: 0.15, side: THREE.DoubleSide, emissive: 0x92400e, emissiveIntensity: 0.3 })
      );
      mirror.position.copy(STAR_POS).add(new THREE.Vector3(7, 3, -6));
      mirror.lookAt(STAR_POS);
      g.add(mirror);
      break;
    }

    case 'nicoll_dyson_beam': {
      const grp = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.28, 12, 48), MAT.gold);
      grp.position.set(0, 6.2, 14.5);
      grp.lookAt(0, 22, 45);
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.55, 38, 14, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })
      );
      beam.rotation.x = Math.PI / 2; beam.position.z = 19;
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.16, 38, 10, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
      );
      core.rotation.x = Math.PI / 2; core.position.z = 19;
      grp.add(ring, beam, core);
      g.add(grp);
      animatedItems.push({ type: 'spinZ', obj: ring, speed: 0.85 });
      animatedItems.push({ type: 'pulseOpacity', mat: beam.material, base: 0.45, amp: 0.3, speed: 4.0 });
      break;
    }

    case 'alderson_disk': {
      const disk = new THREE.Mesh(
        new THREE.RingGeometry(15.2, 19.6, 96),
        new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.35, side: THREE.DoubleSide, emissive: 0x065f46, emissiveIntensity: 0.32 })
      );
      disk.rotation.x = Math.PI / 2.08;
      const edge = new THREE.Mesh(new THREE.TorusGeometry(19.6, 0.16, 8, 96), MAT.gold);
      edge.rotation.copy(disk.rotation);
      g.add(disk, edge);
      animatedItems.push({ type: 'spinZ', obj: disk, speed: 0.022 });
      break;
    }

    case 'penrose_sphere': {
      const ps = new THREE.Group();
      ps.position.set(-13.5, -7.2, 8.5);
      const core = new THREE.Mesh(new THREE.SphereGeometry(1.3, 24, 24), new THREE.MeshBasicMaterial({ color: 0x312e81 }));
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.18, 10, 48), MAT.gold);
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.14, 10, 48), MAT.cyanGlow);
      r2.rotation.y = Math.PI / 2;
      ps.add(core, r1, r2);
      g.add(ps);
      animatedItems.push({ type: 'spinY', obj: r1, speed: 1.5 });
      animatedItems.push({ type: 'spinX', obj: r2, speed: -1.2 });
      break;
    }

    case 'quasar_beacon': {
      const qb = new THREE.Group();
      qb.position.set(16.5, 8.8, 9.2);
      const spire = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), MAT.white);
      spire.scale.set(0.65, 2.2, 0.65);
      const jetMat = new THREE.MeshBasicMaterial({ color: 0xe879f9, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      const beam1 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 16, 12, 1, true), jetMat);
      beam1.position.y = 8; beam1.rotation.x = Math.PI;
      const beam2 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 16, 12, 1, true), jetMat);
      beam2.position.y = -8;
      qb.add(spire, beam1, beam2);
      g.add(qb);
      animatedItems.push({ type: 'spinZ', obj: qb, speed: 0.35 });
      break;
    }

    case 'neutron_forge': {
      const nf = new THREE.Group();
      nf.position.set(-14.2, 9.5, -12.5);
      const star = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 24), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.14, 10, 48), MAT.cyanGlow);
      const cage = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.2, 8, 24), MAT.darkSteel);
      cage.rotation.x = Math.PI / 2;
      const jetMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.06, 9, 10, 1, true), jetMat);
      jet.rotation.z = 0.45;
      nf.add(star, halo, cage, jet);
      g.add(nf);
      animatedItems.push({ type: 'spinZ', obj: nf, speed: 2.2 });
      break;
    }

    case 'ringworld_arc': {
      const arc = new THREE.Group();
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(13.8, 13.8, 1.5, 64, 1, true, 0, Math.PI * 0.9),
        new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x064e3b, emissiveIntensity: 0.45, side: THREE.DoubleSide, roughness: 0.7 })
      );
      const rimT = new THREE.Mesh(new THREE.TorusGeometry(13.8, 0.14, 8, 64, Math.PI * 0.9), MAT.gold);
      rimT.rotation.x = Math.PI / 2; rimT.position.y = 0.75;
      const rimB = rimT.clone(); rimB.position.y = -0.75;
      arc.add(band, rimT, rimB);
      arc.rotation.z = 0.35;
      g.add(arc);
      animatedItems.push({ type: 'orbitY', obj: arc, speed: 0.045 });
      break;
    }

    case 'temporal_clock': {
      const ast = new THREE.Group();
      ast.position.set(0, -10.5, -14.0);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      ast.add(core);
      for (let i = 0; i < 4; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5 + i * 0.55, 0.08, 8, 48), MAT.gold);
        ring.rotation.set(i * 0.6, i * 0.8, 0);
        ast.add(ring);
        animatedItems.push({ type: i % 2 === 0 ? 'spinX' : 'spinY', obj: ring, speed: 0.55 + i * 0.25 });
      }
      g.add(ast);
      break;
    }

    case 'quantum_entangler': {
      const grp = new THREE.Group();
      const t1 = new THREE.Mesh(new THREE.TetrahedronGeometry(1.15, 0), MAT.purpleGlow);
      t1.position.set(-12.5, 2.5, 11.5);
      const t2 = new THREE.Mesh(new THREE.TetrahedronGeometry(1.15, 0), MAT.cyanGlow);
      t2.position.set(12.5, 2.5, -11.5);
      const lineGeo = new THREE.BufferGeometry().setFromPoints([t1.position, t2.position]);
      const lineMat = new THREE.LineBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending });
      const filament = new THREE.Line(lineGeo, lineMat);
      grp.add(t1, t2, filament);
      g.add(grp);
      animatedItems.push({ type: 'spinY', obj: t1, speed: 1.8 });
      animatedItems.push({ type: 'spinY', obj: t2, speed: -1.8 });
      animatedItems.push({ type: 'pulseOpacity', mat: lineMat, base: 0.45, amp: 0.45, speed: 4.5 });
      break;
    }

    case 'omega_monolith': {
      const mono = new THREE.Group();
      mono.position.set(0, 15.8, 0);
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.2, 0.55), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.95, roughness: 0.12 }));
      const halo = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.12, 10, 48), MAT.gold);
      halo.rotation.x = Math.PI / 2; halo.position.y = 2.6;
      const crown = new THREE.Group();
      for (let t = 0; t < 6; t++) {
        const a = (t / 6) * Math.PI * 2;
        const tab = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.9, 0.08), MAT.gold);
        tab.position.set(Math.cos(a) * 2.2, 0, Math.sin(a) * 2.2);
        tab.rotation.y = -a;
        crown.add(tab);
      }
      mono.add(pillar, halo, crown);
      g.add(mono);
      animatedItems.push({ type: 'spinY', obj: crown, speed: 0.55 });
      animatedItems.push({ type: 'bob', obj: mono, baseY: 15.8, amp: 0.8, speed: 0.8, phase: 0 });
      break;
    }
  }
};
