// =========================================================================
// 扩展精细近地轨道设施 3D 建模与实时动画（新增 10 种，合计 19 种轨道建筑）
// =========================================================================
window.DG = window.DG || {};
DG.models = DG.models || {};

DG.models.spawnOrbit2 = function (id, idx, ctx) {
  const { PLANET_RADIUS, MAT, orbitRoot, getModelGroup, pseudoRand, animatedItems } = ctx;
  const g = getModelGroup(id, orbitRoot);

  switch (id) {
    case 'gps_constellation': {
      for (let p = 0; p < 3; p++) {
        const ringGrp = new THREE.Group();
        ringGrp.rotation.x = (p * Math.PI) / 3 + 0.3;
        ringGrp.rotation.y = (p * Math.PI) / 4;
        const path = new THREE.Mesh(
          new THREE.TorusGeometry(4.85, 0.008, 6, 72),
          new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.25 })
        );
        ringGrp.add(path);
        const sat = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 3), MAT.gold);
        sat.position.set(4.85, 0, 0);
        ringGrp.add(sat);
        g.add(ringGrp);
        animatedItems.push({ type: 'spinZ', obj: ringGrp, speed: 0.52 + p * 0.12 });
      }
      break;
    }

    case 'space_hotel': {
      const pivot = new THREE.Group();
      pivot.rotation.y = (idx * Math.PI) / 2;
      const hotel = new THREE.Group();
      hotel.position.set(5.35, 0.72 * (idx % 2 === 0 ? 1 : -1), 0);
      const w1 = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.065, 8, 24), MAT.white);
      const w2 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 20), MAT.gold);
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.36, 8), MAT.darkSteel);
      axle.rotation.x = Math.PI / 2;
      const lounge = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), MAT.cyanGlow);
      hotel.add(w1, w2, axle, lounge);
      pivot.add(hotel);
      g.add(pivot);
      animatedItems.push({ type: 'orbitY', obj: pivot, speed: 0.19 });
      animatedItems.push({ type: 'spinZ', obj: hotel, speed: 1.1 });
      break;
    }

    case 'solar_sail_fleet': {
      const pivot = new THREE.Group();
      pivot.rotation.set(0.35 + (idx % 3) * 0.25, (idx * Math.PI * 2) / 10, 0);
      const sail = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.012, 4), MAT.gold);
      sail.position.set(6.05, 0, 0);
      sail.rotation.x = Math.PI / 2;
      const pod = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), MAT.cyanGlow);
      pod.position.set(6.05, 0, 0.04);
      pivot.add(sail, pod);
      g.add(pivot);
      animatedItems.push({ type: 'orbitY', obj: pivot, speed: 0.31 });
      break;
    }

    case 'cryo_vault': {
      const pivot = new THREE.Group();
      pivot.rotation.y = (idx * Math.PI * 2) / 6;
      const vault = new THREE.Group();
      vault.position.set(5.9, -0.85, 0);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.44, 12), MAT.white);
      const rad = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.02), MAT.glass);
      const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), MAT.emeraldGlow);
      b1.position.y = 0.24;
      vault.add(cyl, rad, b1);
      pivot.add(vault);
      g.add(pivot);
      animatedItems.push({ type: 'orbitY', obj: pivot, speed: 0.16 });
      animatedItems.push({ type: 'spinY', obj: rad, speed: 1.5 });
      break;
    }

    case 'debris_sweeper': {
      const pivot = new THREE.Group();
      pivot.rotation.set(pseudoRand(idx * 2) * 1.1, pseudoRand(idx * 5) * 6.28, 0);
      const bot = new THREE.Group();
      bot.position.set(4.95, 0, 0);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.18), MAT.darkSteel);
      const laser = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01, 0.01, 0.9, 6),
        new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
      );
      laser.position.y = -0.48;
      bot.add(frame, laser);
      pivot.add(bot);
      g.add(pivot);
      animatedItems.push({ type: 'orbitY', obj: pivot, speed: 0.55 });
      animatedItems.push({ type: 'blink', obj: laser, speed: 6.5, phase: idx });
      break;
    }

    case 'fuel_depot': {
      const pivot = new THREE.Group();
      pivot.rotation.y = (idx * Math.PI * 2) / 5;
      const depot = new THREE.Group();
      depot.position.set(6.55, 0.35, 0);
      const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.58, 8), MAT.darkSteel);
      depot.add(spine);
      for (let t = 0; t < 6; t++) {
        const a = (t / 6) * Math.PI * 2;
        const tank = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), MAT.cyanGlow);
        tank.position.set(Math.cos(a) * 0.16, (t % 2 === 0 ? 0.12 : -0.12), Math.sin(a) * 0.16);
        depot.add(tank);
      }
      pivot.add(depot);
      g.add(pivot);
      animatedItems.push({ type: 'orbitY', obj: pivot, speed: 0.14 });
      animatedItems.push({ type: 'spinY', obj: depot, speed: 0.7 });
      break;
    }

    case 'telescope_array': {
      const pivot = new THREE.Group();
      pivot.rotation.y = (idx * Math.PI) / 3;
      const scope = new THREE.Group();
      scope.position.set(7.1, 0.9, 0);
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.03, 4), MAT.white);
      const mirror = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 6), MAT.gold);
      mirror.rotation.x = Math.PI / 2; mirror.position.y = 0.2;
      scope.add(shield, mirror);
      pivot.add(scope);
      g.add(pivot);
      animatedItems.push({ type: 'orbitY', obj: pivot, speed: 0.11 });
      animatedItems.push({ type: 'spinY', obj: mirror, speed: 0.85 });
      break;
    }

    case 'bio_station': {
      const pivot = new THREE.Group();
      pivot.rotation.y = (idx * Math.PI) / 2;
      const st = new THREE.Group();
      st.position.set(5.45, -0.45, 0);
      const podL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), MAT.glass);
      podL.position.x = -0.24;
      const coreL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), MAT.emeraldGlow);
      coreL.position.x = -0.24;
      const podR = podL.clone(); podR.position.x = 0.24;
      const coreR = coreL.clone(); coreR.position.x = 0.24;
      const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.48, 8), MAT.white);
      bridge.rotation.z = Math.PI / 2;
      st.add(podL, coreL, podR, coreR, bridge);
      pivot.add(st);
      g.add(pivot);
      animatedItems.push({ type: 'orbitY', obj: pivot, speed: 0.21 });
      animatedItems.push({ type: 'spinY', obj: st, speed: 1.4 });
      break;
    }

    case 'power_beaming': {
      const pivot = new THREE.Group();
      pivot.rotation.y = (idx * Math.PI * 2) / 6;
      const plat = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 6), MAT.gold);
      plat.position.set(4.9, 0.2, 0);
      const wave = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.22, 1.5, 10, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })
      );
      wave.position.set(4.15, 0.16, 0);
      wave.rotation.z = Math.PI / 2;
      pivot.add(plat, wave);
      g.add(pivot);
      animatedItems.push({ type: 'orbitY', obj: pivot, speed: 0.24 });
      animatedItems.push({ type: 'pulseOpacity', mat: wave.material, base: 0.25, amp: 0.25, speed: 3.8 });
      break;
    }

    case 'ion_buoy': {
      const pivot = new THREE.Group();
      pivot.rotation.y = (idx * Math.PI * 2) / 8;
      const buoy = new THREE.Group();
      buoy.position.set(6.8, (idx % 2 === 0 ? 1.2 : -1.2), 0);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 16), MAT.gold);
      r1.rotation.x = Math.PI / 2;
      const exhaust = new THREE.Mesh(
        new THREE.ConeGeometry(0.1, 0.45, 10),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })
      );
      exhaust.position.y = -0.25; exhaust.rotation.x = Math.PI;
      buoy.add(r1, exhaust);
      pivot.add(buoy);
      g.add(pivot);
      animatedItems.push({ type: 'orbitY', obj: pivot, speed: 0.18 });
      animatedItems.push({ type: 'pulseOpacity', mat: exhaust.material, base: 0.45, amp: 0.35, speed: 5.0 });
      break;
    }
  }
};
