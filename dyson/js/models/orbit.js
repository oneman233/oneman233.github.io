// =========================================================================
// 精细近地轨道设施 3D 建模与实时动画（9 种）
// =========================================================================
window.DG = window.DG || {};
DG.models = DG.models || {};

DG.models.spawnOrbit = function (id, idx, ctx) {
  const { PLANET_RADIUS, MAT, orbitRoot, surfaceGroup, planetRoot, getModelGroup, placeOnSurface, pseudoRand, animatedItems } = ctx;

  switch (id) {
    case 'scout_sat': {
      const g = getModelGroup(id, orbitRoot);
      const pivot = new THREE.Group();
      pivot.rotation.set(pseudoRand(idx) * Math.PI, pseudoRand(idx + 5) * Math.PI, 0);
      const sat = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.13, 6), MAT.gold);
      const dish = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.04, 12, 1, true), MAT.white);
      dish.position.y = 0.09; dish.rotation.x = Math.PI;
      const boom = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.014, 0.02), MAT.darkSteel);
      const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.01, 0.13), MAT.solarGrid);
      w1.position.x = 0.26;
      const w2 = w1.clone(); w2.position.x = -0.26;
      const strobe = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), MAT.emeraldGlow);
      strobe.position.y = -0.09;
      sat.add(body, dish, boom, w1, w2, strobe);
      sat.position.set(4.15 + (idx % 4) * 0.24, 0, 0);
      pivot.add(sat);
      g.add(pivot);
      animatedItems.push({ type: 'orbitY', obj: pivot, speed: 0.42 + (idx % 3) * 0.14 });
      animatedItems.push({ type: 'blink', obj: strobe, speed: 4.0, phase: idx });
      break;
    }

    case 'relay_net': {
      const g = getModelGroup(id, orbitRoot);
      if (idx === 0) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(4.6, 0.014, 6, 96),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.34 })
        );
        ring.rotation.x = Math.PI / 2.15;
        g.add(ring);
      }
      const pivot = new THREE.Group();
      pivot.rotation.x = 0.18;
      pivot.rotation.y = (idx * Math.PI * 2) / 18;
      const hub = new THREE.Group();
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), MAT.cyanGlow);
      const whip1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 4), MAT.white);
      const whip2 = whip1.clone(); whip2.rotation.z = Math.PI / 2;
      hub.add(core, whip1, whip2);
      hub.position.set(4.6, 0, 0);
      pivot.add(hub);
      g.add(pivot);
      animatedItems.push({ type: 'orbitY', obj: pivot, speed: 0.62 });
      animatedItems.push({ type: 'spinY', obj: hub, speed: 2.0 });
      break;
    }

    case 'solar_mirror': {
      const g = getModelGroup(id, orbitRoot);
      const pivot = new THREE.Group();
      pivot.rotation.y = (idx * Math.PI * 2) / 12;
      pivot.rotation.z = (idx % 3 - 1) * 0.25;
      const mGroup = new THREE.Group();
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.04, 6), MAT.gold);
      dish.rotation.z = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.02, 6, 6), MAT.darkSteel);
      rim.rotation.y = Math.PI / 2;
      const focusNode = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), MAT.cyanGlow);
      focusNode.position.x = -0.22;
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), MAT.white);
      strut.rotation.z = Math.PI / 2; strut.position.x = -0.11;
      mGroup.add(dish, rim, focusNode, strut);
      mGroup.position.set(5.15, 0, 0);
      pivot.add(mGroup);
      g.add(pivot);
      animatedItems.push({ type: 'orbitY', obj: pivot, speed: 0.28 });
      animatedItems.push({ type: 'sunTrack', obj: mGroup, speed: 0.8, phase: idx });
      break;
    }

    case 'space_elevator': {
      const g = getModelGroup(id, surfaceGroup);
      const tower = new THREE.Group();
      const cableH = 3.4;
      // Anchor megabase
      const anchor = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.14, 6), MAT.darkSteel);
      anchor.position.y = 0.06;
      // Twin-rail carbon tether lattice
      const railL = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, cableH, 6), MAT.white);
      railL.position.set(-0.045, cableH / 2, 0);
      const railR = railL.clone(); railR.position.x = 0.045;
      // Geostationary counterweight station with spinning ring
      const station = new THREE.Group();
      station.position.y = cableH;
      const coreBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.38), MAT.gold);
      const habRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 8, 28), MAT.white);
      habRing.rotation.x = Math.PI / 2;
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), MAT.cyanGlow);
      beacon.position.y = 0.22;
      station.add(coreBox, habRing, beacon);

      // Dual opposing climber pods
      const pod1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.12), MAT.cyanGlow);
      const pod2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.11), MAT.gold);
      tower.add(anchor, railL, railR, station, pod1, pod2);
      placeOnSurface(tower, 0.0, idx * ((Math.PI * 2) / 3), PLANET_RADIUS);
      g.add(tower);
      animatedItems.push({ type: 'elevatorPod', obj: pod1, speed: 1.25, phase: idx * 2 });
      animatedItems.push({ type: 'elevatorPod', obj: pod2, speed: 1.25, phase: idx * 2 + Math.PI });
      animatedItems.push({ type: 'spinY', obj: habRing, speed: 1.6 });
      break;
    }

    case 'orbital_dock': {
      const g = getModelGroup(id, orbitRoot);
      const pivot = new THREE.Group();
      pivot.rotation.y = (idx * Math.PI) / 2;
      const dock = new THREE.Group();
      dock.position.set(5.65, (idx % 2 === 0 ? 0.52 : -0.52), 0);
      // Open gantry truss frame
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.36, 0.44), new THREE.MeshBasicMaterial({ color: 0x64748b, wireframe: true }));
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 0.12), MAT.darkSteel);
      spine.position.y = 0.2;
      // Unfinished starship hull inside bay
      const ship = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.58, 6), MAT.white);
      ship.rotation.z = Math.PI / 2;
      const weldMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 });
      const weld = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), weldMat);
      weld.position.set(0.08, 0.05, 0.08);
      // Orbiting shuttle tug
      const tugPivot = new THREE.Group();
      const tug = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.06), MAT.gold);
      tug.position.set(0.55, 0, 0);
      tugPivot.add(tug);
      dock.add(frame, spine, ship, weld, tugPivot);
      pivot.add(dock);
      g.add(pivot);
      animatedItems.push({ type: 'orbitY', obj: pivot, speed: 0.17 });
      animatedItems.push({ type: 'blink', obj: weld, speed: 7.5, phase: idx * 2 });
      animatedItems.push({ type: 'orbitY', obj: tugPivot, speed: 2.1 });
      break;
    }

    case 'habitat_ring': {
      const g = getModelGroup(id, orbitRoot);
      const ringGroup = new THREE.Group();
      const outerHull = new THREE.Mesh(new THREE.TorusGeometry(6.35, 0.19, 14, 112), MAT.white);
      outerHull.rotation.x = Math.PI / 2;
      const innerStrip = new THREE.Mesh(new THREE.TorusGeometry(6.18, 0.075, 10, 112), MAT.cyanGlow);
      innerStrip.rotation.x = Math.PI / 2;
      const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(6.54, 0.035, 8, 112), MAT.gold);
      goldTrim.rotation.x = Math.PI / 2;
      ringGroup.add(outerHull, innerStrip, goldTrim);
      for (let s = 0; s < 8; s++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.3), MAT.darkSteel);
        const a = (s * Math.PI * 2) / 8;
        spoke.position.set(Math.cos(a) * 6.35, 0, Math.sin(a) * 6.35);
        spoke.rotation.y = -a;
        ringGroup.add(spoke);
      }
      // Counter-rotating solar collector crown
      const crown = new THREE.Mesh(new THREE.TorusGeometry(6.35, 0.06, 6, 48), MAT.solarGrid);
      crown.rotation.x = Math.PI / 2; crown.position.y = 0.55;
      ringGroup.add(crown);
      ringGroup.rotation.z = 0.22;
      g.add(ringGroup);
      animatedItems.push({ type: 'orbitY', obj: ringGroup, speed: 0.12 });
      animatedItems.push({ type: 'orbitY', obj: crown, speed: -0.26 });
      break;
    }

    case 'shield_grid': {
      const g = getModelGroup(id, planetRoot);
      const outer = new THREE.Mesh(
        new THREE.IcosahedronGeometry(PLANET_RADIUS * 1.25, 2),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.15 })
      );
      const eqRing = new THREE.Mesh(
        new THREE.TorusGeometry(PLANET_RADIUS * 1.255, 0.025, 8, 96),
        new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45 })
      );
      eqRing.rotation.x = Math.PI / 2;
      g.add(outer, eqRing);
      animatedItems.push({ type: 'pulseOpacity', mat: outer.material, base: 0.12, amp: 0.075, speed: 2.0 });
      animatedItems.push({ type: 'orbitY', obj: outer, speed: 0.06 });
      break;
    }

    case 'asteroid_harvester': {
      const g = getModelGroup(id, orbitRoot);
      const belt = new THREE.Group();
      const rockMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9, metalness: 0.12 });
      for (let a = 0; a < 30; a++) {
        const ang = (a / 30) * Math.PI * 2 + Math.random() * 0.18;
        const rad = 7.35 + (Math.random() - 0.5) * 0.72;
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 + Math.random() * 0.14, 0), rockMat);
        rock.position.set(Math.cos(ang) * rad, (Math.random() - 0.5) * 0.42, Math.sin(ang) * rad);
        rock.rotation.set(Math.random() * 3, Math.random() * 3, 0);
        belt.add(rock);

        // Attach mining drones with active cyan laser beams to every 5th asteroid
        if (a % 5 === 0) {
          const drone = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.08), MAT.gold);
          drone.position.set(rock.position.x, rock.position.y + 0.48, rock.position.z);
          const beam = new THREE.Mesh(
            new THREE.CylinderGeometry(0.012, 0.025, 0.42, 6),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending })
          );
          beam.position.set(rock.position.x, rock.position.y + 0.25, rock.position.z);
          belt.add(drone, beam);
          animatedItems.push({ type: 'blink', obj: beam, speed: 5.5, phase: a });
        }
      }
      belt.rotation.x = -0.15;
      g.add(belt);
      animatedItems.push({ type: 'orbitY', obj: belt, speed: 0.09 });
      break;
    }

    case 'lunar_base': {
      const g = getModelGroup(id, orbitRoot);
      const pivot = new THREE.Group();
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.98, 32, 32),
        new THREE.MeshStandardMaterial({ map: MAT.moonMap, roughness: 0.9, metalness: 0.05 })
      );
      moon.position.set(8.85, 1.45, 0);
      // Multi-dome colony complex
      const mainDome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT.cyanGlow);
      mainDome.position.set(0, 0.94, 0);
      const sideDome = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), MAT.glass);
      sideDome.position.set(0.26, 0.91, 0.12);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.42, 6), MAT.gold);
      mast.position.set(-0.2, 1.12, -0.08);
      moon.add(mainDome, sideDome, mast);

      const beamMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 5.4, 8), beamMat);
      beam.position.set(6.15, 0.9, 0);
      beam.rotation.z = Math.PI / 2 + 0.16;
      pivot.add(moon, beam);
      g.add(pivot);
      animatedItems.push({ type: 'orbitY', obj: pivot, speed: 0.1 });
      animatedItems.push({ type: 'pulseOpacity', mat: beamMat, base: 0.42, amp: 0.25, speed: 3.0 });
      break;
    }
  }
};
