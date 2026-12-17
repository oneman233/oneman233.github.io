// =========================================================================
// 精细地表建筑 3D 建模与实时动画（10 种）
// =========================================================================
window.DG = window.DG || {};
DG.models = DG.models || {};

DG.models.spawnSurface = function (id, idx, ctx) {
  const { PLANET_RADIUS, MAT, surfaceGroup, getModelGroup, placeOnSurface, pseudoRand, animatedItems } = ctx;
  const lat = (pseudoRand(idx * 3.1 + id.length) - 0.5) * 1.92;
  const lon = pseudoRand(idx * 7.7 + id.charCodeAt(0)) * Math.PI * 2;
  const g = getModelGroup(id, surfaceGroup);

  switch (id) {
    case 'solar_array': {
      const item = new THREE.Group();
      // Concrete foundation pad
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.03, 6), MAT.concrete);
      pad.position.y = 0.015;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.12, 8), MAT.darkSteel);
      mast.position.y = 0.075;
      const tracker = new THREE.Group();
      tracker.position.y = 0.135;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.025), MAT.white);
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.22), MAT.solarGrid);
      wingL.position.x = -0.1;
      const wingR = wingL.clone(); wingR.position.x = 0.1;
      const node = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), MAT.cyanGlow);
      node.position.y = 0.018;
      tracker.add(arm, wingL, wingR, node);
      item.add(pad, mast, tracker);
      placeOnSurface(item, lat, lon, PLANET_RADIUS - 0.012);
      g.add(item);
      animatedItems.push({ type: 'sunTrack', obj: tracker, speed: 0.9, phase: idx * 1.3 });
      break;
    }

    case 'wind_turbine': {
      const item = new THREE.Group();
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.03, 8), MAT.concrete);
      pad.position.y = 0.015;
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.048, 0.04, 8), MAT.darkSteel);
      flange.position.y = 0.04;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.034, 0.44, 10), MAT.white);
      pole.position.y = 0.25;
      const yawHead = new THREE.Group();
      yawHead.position.y = 0.47;
      const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.046, 0.11), MAT.white);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), MAT.redBeacon);
      beacon.position.set(0, 0.036, -0.035);
      const hub = new THREE.Group();
      hub.position.set(0, 0, 0.062);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.05, 8), MAT.gold);
      nose.rotation.x = Math.PI / 2; nose.position.z = 0.015;
      hub.add(nose);
      for (let b = 0; b < 3; b++) {
        const pivot = new THREE.Group();
        pivot.rotation.z = (b * Math.PI * 2) / 3;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.22, 0.009), MAT.white);
        blade.position.y = 0.11; blade.rotation.y = 0.22;
        pivot.add(blade);
        hub.add(pivot);
      }
      yawHead.add(nacelle, beacon, hub);
      item.add(pad, flange, pole, yawHead);
      placeOnSurface(item, lat, lon, PLANET_RADIUS - 0.012);
      g.add(item);
      animatedItems.push({ type: 'spinZ', obj: hub, speed: 4.2 + (idx % 3) * 0.9 });
      animatedItems.push({ type: 'blink', obj: beacon, speed: 3.0, phase: idx });
      break;
    }

    case 'mining_rig': {
      // Exquisite Deep-Bore Mining Derrick with reciprocating drill string, spinning auger & steam plumes!
      const item = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.28), MAT.concrete);
      base.position.y = 0.02;
      const boreRim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 8, 16), MAT.darkSteel);
      boreRim.rotation.x = Math.PI / 2; boreRim.position.y = 0.045;
      const magmaPit = new THREE.Mesh(new THREE.CircleGeometry(0.068, 14), MAT.orangeGlow);
      magmaPit.rotation.x = -Math.PI / 2; magmaPit.position.y = 0.044;
      item.add(base, boreRim, magmaPit);

      // 4-leg steel lattice derrick frame
      const corners = [[-0.09, -0.09], [0.09, -0.09], [0.09, 0.09], [-0.09, 0.09]];
      corners.forEach(([cx, cz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.015, 0.42, 6), MAT.darkSteel);
        leg.position.set(cx * 0.72, 0.22, cz * 0.72);
        leg.rotation.z = cx > 0 ? 0.14 : -0.14;
        leg.rotation.x = cz > 0 ? -0.14 : 0.14;
        item.add(leg);
      });
      // Cross braces at 2 heights
      [0.16, 0.3].forEach((hy, li) => {
        const sz = li === 0 ? 0.15 : 0.105;
        const brace = new THREE.Mesh(new THREE.BoxGeometry(sz, 0.014, sz), MAT.gold);
        brace.position.y = hy;
        brace.material = MAT.darkSteel;
        item.add(brace);
      });
      // Crown block at top
      const crown = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.11), MAT.gold);
      crown.position.y = 0.43;
      const warnLight = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), MAT.orangeGlow);
      warnLight.position.y = 0.48;
      item.add(crown, warnLight);

      // Animated reciprocating drill assembly + auger head
      const drillRig = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8), MAT.white);
      shaft.position.y = 0.17;
      const auger = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.09, 6), MAT.gold);
      auger.rotation.x = Math.PI; auger.position.y = 0.03;
      drillRig.add(shaft, auger);
      drillRig.position.y = 0.04;
      item.add(drillRig);

      // Rising steam/heat sparks
      const sparks = [];
      for (let s = 0; s < 4; s++) {
        const sp = new THREE.Mesh(
          new THREE.SphereGeometry(0.024, 6, 6),
          new THREE.MeshBasicMaterial({ color: s % 2 === 0 ? 0xfb923c : 0xe2e8f0, transparent: true, opacity: 0.75 })
        );
        sp.position.set((s % 2 === 0 ? 0.05 : -0.05), 0.1, (s < 2 ? 0.05 : -0.05));
        item.add(sp);
        sparks.push(sp);
      }

      placeOnSurface(item, lat, lon, PLANET_RADIUS - 0.014);
      g.add(item);
      animatedItems.push({ type: 'drillPump', obj: drillRig, speed: 3.4, phase: idx * 1.1 });
      animatedItems.push({ type: 'spinY', obj: auger, speed: 8.5 });
      animatedItems.push({ type: 'plume', objs: sparks, speed: 1.5, phase: idx * 0.7 });
      animatedItems.push({ type: 'blink', obj: warnLight, speed: 4.5, phase: idx });
      break;
    }

    case 'geothermal': {
      const item = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.06, 8), MAT.darkSteel);
      base.position.y = 0.03;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT.darkSteel);
      dome.position.y = 0.05;
      // 4 cooling fin buttresses
      for (let f = 0; f < 4; f++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.11), MAT.white);
        const a = (f * Math.PI) / 2;
        fin.position.set(Math.cos(a) * 0.15, 0.1, Math.sin(a) * 0.15);
        fin.rotation.y = -a + Math.PI / 2;
        item.add(fin);
      }
      const coreMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.92 });
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.22, 12), coreMat);
      core.position.y = 0.12;
      const fan = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.016, 0.032), MAT.gold);
      fan.position.y = 0.245;
      const fan2 = fan.clone(); fan2.rotation.y = Math.PI / 2;
      const turbine = new THREE.Group();
      turbine.add(fan, fan2);
      const pulseRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.09, 0.012, 6, 16),
        new THREE.MeshBasicMaterial({ color: 0xfdba74, transparent: true, opacity: 0.7 })
      );
      pulseRing.rotation.x = Math.PI / 2; pulseRing.position.y = 0.24;
      item.add(base, dome, core, turbine, pulseRing);
      placeOnSurface(item, lat, lon, PLANET_RADIUS - 0.012);
      g.add(item);
      animatedItems.push({ type: 'spinY', obj: turbine, speed: 5.5 });
      animatedItems.push({ type: 'pulseOpacity', mat: coreMat, base: 0.75, amp: 0.22, speed: 3.2 });
      animatedItems.push({ type: 'riseRing', obj: pulseRing, minY: 0.22, maxY: 0.44, speed: 1.4, phase: idx });
      break;
    }

    case 'hydro_farm': {
      const item = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.022, 8, 20), MAT.white);
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.02;
      const floor = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.035, 16), MAT.concrete);
      floor.position.y = 0.015;
      // Geodesic rib frame
      const ribs = new THREE.Mesh(
        new THREE.SphereGeometry(0.184, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0xe2e8f0, wireframe: true, transparent: true, opacity: 0.38 })
      );
      ribs.position.y = 0.02;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT.glass);
      dome.position.y = 0.02;
      // Miniature inner forest canopy
      for (let t = 0; t < 4; t++) {
        const a = (t * Math.PI) / 2 + 0.4;
        const tree = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.09, 6), MAT.emeraldGlow);
        tree.position.set(Math.cos(a) * 0.075, 0.065, Math.sin(a) * 0.075);
        item.add(tree);
      }
      const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.035, 0), MAT.cyanGlow);
      spire.position.y = 0.13;
      item.add(floor, ring, ribs, dome, spire);
      placeOnSurface(item, lat, lon, PLANET_RADIUS - 0.012);
      g.add(item);
      animatedItems.push({ type: 'spinY', obj: spire, speed: 2.8 });
      break;
    }

    case 'fusion_plant': {
      const item = new THREE.Group();
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 0.05, 6), MAT.darkSteel);
      pad.position.y = 0.025;
      const plasmaRing = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.036, 12, 24), MAT.cyanGlow);
      plasmaRing.rotation.x = Math.PI / 2; plasmaRing.position.y = 0.12;
      // 8 D-shaped magnetic field coils wrapping the plasma
      const coilGroup = new THREE.Group();
      coilGroup.position.y = 0.12;
      for (let c = 0; c < 8; c++) {
        const a = (c / 8) * Math.PI * 2;
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.013, 6, 12), MAT.gold);
        coil.position.set(Math.cos(a) * 0.13, 0, Math.sin(a) * 0.13);
        coil.rotation.y = -a;
        coilGroup.add(coil);
      }
      const coreBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.24, 8), MAT.white);
      coreBeacon.position.y = 0.14;
      const topOrb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), MAT.cyanGlow);
      topOrb.position.y = 0.27;
      item.add(pad, plasmaRing, coilGroup, coreBeacon, topOrb);
      placeOnSurface(item, lat, lon, PLANET_RADIUS - 0.012);
      g.add(item);
      animatedItems.push({ type: 'spinY', obj: coilGroup, speed: 1.4 });
      animatedItems.push({ type: 'bob', obj: topOrb, baseY: 0.27, amp: 0.035, speed: 3.5, phase: idx });
      break;
    }

    case 'arcology': {
      const item = new THREE.Group();
      const h = 0.48 + (idx % 3) * 0.18;
      const podium = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.24), MAT.darkSteel);
      podium.position.y = 0.04;
      const body1 = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.115, h * 0.65, 6), MAT.windowTower);
      body1.position.y = h * 0.325 + 0.06;
      const gardenRing = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.092, 0.03, 6), MAT.emeraldGlow);
      gardenRing.position.y = h * 0.62;
      const body2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.066, h * 0.38, 6), MAT.windowTower);
      body2.position.y = h * 0.8 + 0.04;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.24, 6), MAT.gold);
      spire.position.y = h + 0.14;
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), MAT.cyanGlow);
      beacon.position.y = h + 0.26;
      // Orbiting flying traffic light dot
      const trafficPivot = new THREE.Group();
      trafficPivot.position.y = h * 0.45;
      const shuttle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.012, 0.016), MAT.gold);
      shuttle.position.x = 0.16;
      trafficPivot.add(shuttle);
      item.add(podium, body1, gardenRing, body2, spire, beacon, trafficPivot);
      placeOnSurface(item, lat, lon, PLANET_RADIUS - 0.014);
      g.add(item);
      animatedItems.push({ type: 'orbitY', obj: trafficPivot, speed: 2.2 + (idx % 2) * 0.7 });
      animatedItems.push({ type: 'blink', obj: beacon, speed: 2.8, phase: idx });
      break;
    }

    case 'mass_driver': {
      const arcAngle = Math.PI * 0.62;
      const railR = PLANET_RADIUS + 0.17;
      const trackGroup = new THREE.Group();
      trackGroup.rotation.z = idx * Math.PI + 0.35;
      const rail = new THREE.Mesh(new THREE.TorusGeometry(railR, 0.042, 8, 64, arcAngle), MAT.gold);
      const glow = new THREE.Mesh(new THREE.TorusGeometry(railR + 0.045, 0.018, 6, 64, arcAngle), MAT.cyanGlow);
      trackGroup.add(rail, glow);
      // 12 electromagnetic coil gates
      for (let k = 0; k < 12; k++) {
        const a = (k / 11) * arcAngle;
        const gate = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 6, 12), MAT.cyanGlow);
        gate.position.set(Math.cos(a) * railR, Math.sin(a) * railR, 0);
        gate.rotation.y = Math.PI / 2;
        gate.rotation.x = a;
        trackGroup.add(gate);
      }
      // Animated launching cargo projectile
      const pod = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      trackGroup.add(pod);
      g.add(trackGroup);
      animatedItems.push({ type: 'massPod', obj: pod, radius: railR + 0.03, arcAngle, speed: 0.95, phase: idx * 0.5 });
      break;
    }

    case 'quantum_hub': {
      const item = new THREE.Group();
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.12, 3), MAT.darkSteel);
      plinth.position.y = 0.06;
      for (let p = 0; p < 3; p++) {
        const a = (p * Math.PI * 2) / 3;
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.34, 0.038), MAT.white);
        pylon.position.set(Math.cos(a) * 0.14, 0.26, Math.sin(a) * 0.14);
        item.add(pylon);
      }
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), MAT.cyanGlow);
      core.position.y = 0.52;
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.016, 6, 24), MAT.gold);
      r1.position.y = 0.52;
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.012, 6, 24), MAT.cyanGlow);
      r2.position.y = 0.52; r2.rotation.x = Math.PI / 2;
      item.add(plinth, core, r1, r2);
      placeOnSurface(item, lat, lon, PLANET_RADIUS - 0.012);
      g.add(item);
      animatedItems.push({ type: 'spinY', obj: r1, speed: 2.6 });
      animatedItems.push({ type: 'spinX', obj: r2, speed: -2.1 });
      animatedItems.push({ type: 'bob', obj: core, baseY: 0.52, amp: 0.06, speed: 3.0, phase: idx });
      break;
    }

    case 'planet_core': {
      const r = PLANET_RADIUS + 0.032;
      const eq = new THREE.Mesh(new THREE.TorusGeometry(r, 0.048, 10, 112), MAT.cyanGlow);
      eq.rotation.x = Math.PI / 2;
      const pol = new THREE.Mesh(new THREE.TorusGeometry(r, 0.036, 8, 112), MAT.gold);
      pol.rotation.y = Math.PI / 4;
      g.add(eq, pol);
      // Armored containment brackets along equator
      for (let b = 0; b < 16; b++) {
        const a = (b / 16) * Math.PI * 2;
        const br = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.16), MAT.darkSteel);
        br.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
        br.rotation.y = -a;
        g.add(br);
      }
      // Flowing energy pulse beads
      const pulsePivot = new THREE.Group();
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        bead.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
        pulsePivot.add(bead);
      }
      g.add(pulsePivot);
      animatedItems.push({ type: 'orbitY', obj: pulsePivot, speed: 0.9 });
      ctx.atmoMat.uniforms.glowColor.value.setHex(0x22d3ee);
      break;
    }
  }
};
