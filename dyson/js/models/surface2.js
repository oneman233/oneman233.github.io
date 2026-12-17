// =========================================================================
// 扩展精细地表建筑 3D 建模与实时动画（新增 10 种，合计 20 种地表建筑）
// =========================================================================
window.DG = window.DG || {};
DG.models = DG.models || {};

DG.models.spawnSurface2 = function (id, idx, ctx) {
  const { PLANET_RADIUS, MAT, surfaceGroup, getModelGroup, placeOnSurface, pseudoRand, animatedItems } = ctx;
  const lat = (pseudoRand(idx * 4.3 + id.length * 2.1) - 0.5) * 1.9;
  const lon = pseudoRand(idx * 8.9 + id.charCodeAt(1)) * Math.PI * 2;
  const g = getModelGroup(id, surfaceGroup);

  switch (id) {
    case 'tidal_station': {
      const item = new THREE.Group();
      const dam = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.14), MAT.concrete);
      dam.position.y = 0.04;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.025, 0.16), MAT.darkSteel);
      cap.position.y = 0.09;
      item.add(dam, cap);
      for (let t = -1; t <= 1; t += 2) {
        const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.08, 8), MAT.cyanGlow);
        rotor.rotation.x = Math.PI / 2;
        rotor.position.set(t * 0.12, 0.045, 0.09);
        item.add(rotor);
        animatedItems.push({ type: 'spinZ', obj: rotor, speed: 5.0 });
      }
      const foam = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.015, 0.06), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.7 }));
      foam.position.set(0, 0.015, 0.14);
      item.add(foam);
      placeOnSurface(item, lat, lon, PLANET_RADIUS - 0.015);
      g.add(item);
      animatedItems.push({ type: 'pulseOpacity', mat: foam.material, base: 0.45, amp: 0.3, speed: 3.5 });
      break;
    }

    case 'maglev_ring': {
      const r = PLANET_RADIUS + 0.09;
      const track = new THREE.Mesh(new THREE.TorusGeometry(r, 0.024, 6, 96), MAT.darkSteel);
      track.rotation.x = Math.PI / 2 + (idx % 2 === 0 ? 0.35 : -0.35);
      const glow = new THREE.Mesh(new THREE.TorusGeometry(r + 0.018, 0.01, 6, 96), MAT.cyanGlow);
      glow.rotation.copy(track.rotation);
      g.add(track, glow);
      const pivot = new THREE.Group();
      pivot.rotation.copy(track.rotation);
      for (let t = 0; t < 2; t++) {
        const train = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.055), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        const a = t * Math.PI;
        train.position.set(Math.cos(a) * (r + 0.02), Math.sin(a) * (r + 0.02), 0);
        train.rotation.z = a + Math.PI / 2;
        pivot.add(train);
      }
      g.add(pivot);
      animatedItems.push({ type: 'spinZ', obj: pivot, speed: idx % 2 === 0 ? 0.95 : -0.82 });
      break;
    }

    case 'radar_array': {
      const item = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.1, 8), MAT.concrete);
      base.position.y = 0.05;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.14, 8), MAT.darkSteel);
      neck.position.y = 0.15;
      const dishPivot = new THREE.Group();
      dishPivot.position.y = 0.24;
      const dish = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.08, 16, 1, true), MAT.white);
      dish.rotation.x = -Math.PI * 0.65;
      const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.16, 6), MAT.gold);
      needle.position.set(0, 0.07, 0.06); needle.rotation.x = 0.65;
      const ping = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.008, 6, 16), new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.75 }));
      ping.position.set(0, 0.12, 0.1);
      dishPivot.add(dish, needle, ping);
      item.add(base, neck, dishPivot);
      placeOnSurface(item, lat, lon, PLANET_RADIUS - 0.012);
      g.add(item);
      animatedItems.push({ type: 'spinY', obj: dishPivot, speed: 0.65 });
      animatedItems.push({ type: 'pulseOpacity', mat: ping.material, base: 0.35, amp: 0.45, speed: 4.0 });
      break;
    }

    case 'particle_collider': {
      const item = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.038, 10, 36), MAT.darkSteel);
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.04;
      const track = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.016, 6, 36), MAT.cyanGlow);
      track.rotation.x = Math.PI / 2; track.position.y = 0.075;
      item.add(ring, track);
      const sparks = new THREE.Group();
      sparks.position.y = 0.075;
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), MAT.cyanGlow);
      s1.position.x = 0.28;
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), MAT.purpleGlow);
      s2.position.x = -0.28;
      sparks.add(s1, s2);
      item.add(sparks);
      placeOnSurface(item, lat, lon, PLANET_RADIUS - 0.012);
      g.add(item);
      animatedItems.push({ type: 'spinY', obj: sparks, speed: 7.5 });
      break;
    }

    case 'carbon_spire': {
      const item = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.075, 0.48, 8), MAT.white);
      stem.position.y = 0.24;
      item.add(stem);
      for (let k = 0; k < 4; k++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11 - k * 0.016, 0.014, 6, 18), MAT.emeraldGlow);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.14 + k * 0.1;
        item.add(ring);
        animatedItems.push({ type: 'bob', obj: ring, baseY: 0.14 + k * 0.1, amp: 0.015, speed: 2.5, phase: k + idx });
      }
      const mist = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), new THREE.MeshBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.45 }));
      mist.position.y = 0.5;
      item.add(mist);
      placeOnSurface(item, lat, lon, PLANET_RADIUS - 0.012);
      g.add(item);
      animatedItems.push({ type: 'pulseOpacity', mat: mist.material, base: 0.28, amp: 0.22, speed: 2.2 });
      break;
    }

    case 'laser_defense': {
      const item = new THREE.Group();
      const bunker = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.08, 8), MAT.darkSteel);
      bunker.position.y = 0.04;
      const turret = new THREE.Group();
      turret.position.y = 0.11;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.12), MAT.white);
      const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.24, 6), MAT.darkSteel);
      b1.position.set(-0.03, 0.1, 0.05); b1.rotation.x = 0.55;
      const b2 = b1.clone(); b2.position.x = 0.03;
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.012, 0.85, 6),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
      );
      beam.position.set(0, 0.52, 0.28); beam.rotation.x = 0.55;
      turret.add(head, b1, b2, beam);
      item.add(bunker, turret);
      placeOnSurface(item, lat, lon, PLANET_RADIUS - 0.012);
      g.add(item);
      animatedItems.push({ type: 'spinY', obj: turret, speed: 0.9 });
      animatedItems.push({ type: 'blink', obj: beam, speed: 4.5, phase: idx * 1.4 });
      break;
    }

    case 'ice_extractor': {
      const item = new THREE.Group();
      const pLat = (idx % 2 === 0 ? 1 : -1) * (1.28 + pseudoRand(idx) * 0.2);
      const tank1 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.22, 10), MAT.glass);
      tank1.position.set(-0.09, 0.11, 0);
      const tank2 = tank1.clone(); tank2.position.x = 0.09;
      const derrick = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 4), MAT.white);
      derrick.position.y = 0.17;
      const vapor = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.015, 6, 16), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.7 }));
      vapor.rotation.x = Math.PI / 2; vapor.position.y = 0.2;
      item.add(tank1, tank2, derrick, vapor);
      placeOnSurface(item, pLat, lon, PLANET_RADIUS - 0.01);
      g.add(item);
      animatedItems.push({ type: 'riseRing', obj: vapor, minY: 0.08, maxY: 0.42, speed: 1.1, phase: idx });
      break;
    }

    case 'volcano_tap': {
      const item = new THREE.Group();
      const crater = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.14, 9), MAT.darkSteel);
      crater.position.y = 0.07;
      const lava = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), MAT.orangeGlow);
      lava.rotation.x = -Math.PI / 2; lava.position.y = 0.141;
      const condenser = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), MAT.gold);
      condenser.position.y = 0.38;
      const siphon = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.07, 0.26, 8), new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.7 }));
      siphon.position.y = 0.24;
      item.add(crater, lava, siphon, condenser);
      placeOnSurface(item, lat, lon, PLANET_RADIUS - 0.015);
      g.add(item);
      animatedItems.push({ type: 'spinY', obj: condenser, speed: 2.2 });
      animatedItems.push({ type: 'pulseOpacity', mat: siphon.material, base: 0.52, amp: 0.28, speed: 3.8 });
      break;
    }

    case 'sky_bridge': {
      const arcLen = Math.PI * 0.28;
      const r = PLANET_RADIUS + 0.085;
      const grp = new THREE.Group();
      grp.rotation.set(pseudoRand(idx) * 1.4, pseudoRand(idx + 3) * Math.PI * 2, 0);
      const deck = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 6, 42, arcLen), MAT.white);
      const light = new THREE.Mesh(new THREE.TorusGeometry(r + 0.018, 0.01, 6, 42, arcLen), MAT.gold);
      grp.add(deck, light);
      const car = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), MAT.cyanGlow);
      grp.add(car);
      g.add(grp);
      animatedItems.push({ type: 'massPod', obj: car, radius: r + 0.02, arcAngle: arcLen, speed: 0.65, phase: idx * 0.4 });
      break;
    }

    case 'weather_control': {
      const item = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.08, 6), MAT.darkSteel);
      base.position.y = 0.04;
      const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.065, 0.56, 4), MAT.white);
      obelisk.position.y = 0.34;
      const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), MAT.cyanGlow);
      tip.position.y = 0.65;
      const wave = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 6, 20), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 }));
      wave.rotation.x = Math.PI / 2; wave.position.y = 0.65;
      item.add(base, obelisk, tip, wave);
      placeOnSurface(item, lat, lon, PLANET_RADIUS - 0.012);
      g.add(item);
      animatedItems.push({ type: 'spinY', obj: tip, speed: 3.0 });
      animatedItems.push({ type: 'riseRing', obj: wave, minY: 0.52, maxY: 0.92, speed: 1.3, phase: idx });
      break;
    }
  }
};
