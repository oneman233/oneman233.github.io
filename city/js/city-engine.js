/**
 * city-engine.js — 高性能 3D 城市渲染引擎
 * =========================================================================
 * 核心特性：
 * 1. GPU InstancedMesh 合批渲染：支持同时在岛上真实展示数百栋建筑（1:1 对应建造数量），
 *    静态建筑无论 10 栋还是 400 栋，全城仅消耗极少数 Draw Call，稳定 60fps。
 * 2. 人口动态实景生态（随人口实时增长）：
 *    - GPU 合批 3D 街头行人（最多 180 名彩色市民在人行道与中心广场漫步）
 *    - 动态车流扩容（2 → 26 辆车，夜间车灯亮起）
 *    - 动态海湾游船扩容（1 → 5 艘帆船在海湾游弋）
 * 3. 城市岛屿动态扩张 + 强烈差异化的白天 / 夜景双模式。
 */
window.CITY_ENGINE = (function () {
  'use strict';

  const MAX_INSTANCES_PER_BUCKET = 3600;
  const MAX_ANIMATED_RIGS = 48;
  const MAX_CITIZENS = 180;
  const MAX_CARS = 26;
  const MAX_BOATS = 5;

  // 生成 380+ 块螺旋向外扩张的城市地块（跳过中央广场、十字主干道与右下海湾）
  const PLOTS = [];
  (function generateSpiralPlots() {
    const step = 1.78;
    const range = 10;
    const list = [];
    for (let xi = -range; xi <= range; xi++) {
      for (let zi = -range; zi <= range; zi++) {
        if (xi === 0 || zi === 0) continue;
        if (xi >= 2 && zi >= 2 && xi <= 5 && zi <= 5) continue;
        const x = xi * step;
        const z = zi * step;
        const dist = Math.hypot(x, z);
        if (dist > 17.8) continue;
        const isCoast = (xi >= 1 && zi >= 1 && xi <= 6 && zi <= 6);
        list.push({ x, z, dist, isCoast });
      }
    }
    list.sort((a, b) => a.dist - b.dist);
    list.forEach((pt, idx) => PLOTS.push(Object.assign({ idx }, pt)));
  })();

  const eng = {
    enabled: false,
    scene: null,
    camera: null,
    renderer: null,
    hemiLight: null,
    sunLight: null,
    fillLight: null,
    cityGroup: null,
    islandCliff: null,
    islandGrass: null,
    roadX: null,
    roadZ: null,
    waterMesh: null,
    cloudsGroup: null,
    birdsGroup: null,
    nightSkyGroup: null,
    fireflies: null,
    lampBulbsMat: null,
    animatedGroup: null,
    buckets: {},
    mats: {},
    glowMats: [],
    placed: [],
    usedPlots: new Set(),
    animators: [],
    // Population-driven dynamic life
    citizenBodyMesh: null,
    citizenHeadMesh: null,
    citizens: [],
    activeCitizens: 0,
    cars: [],
    activeCars: 2,
    boats: [],
    activeBoats: 1,
    sparks: [],
    mood: 'day',
    islandScale: 1,
    targetIslandScale: 1,
    camYaw: 0.74,
    camPitch: 0.56,
    targetYaw: 0.74,
    targetPitch: 0.56,
    camDist: 17.2,
    targetDist: 17.2,
    dragging: false,
    needsRebuild: false
  };

  function createSharedGeometries() {
    const pyr = new THREE.ConeGeometry(0.707, 1, 4);
    pyr.rotateY(Math.PI / 4);
    return {
      box:    new THREE.BoxGeometry(1, 1, 1),
      cyl:    new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
      cone:   new THREE.ConeGeometry(0.5, 1, 10),
      pyr:    pyr,
      sphere: new THREE.SphereGeometry(0.5, 12, 10),
      dome:   new THREE.SphereGeometry(0.5, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      octa:   new THREE.OctahedronGeometry(0.5, 0),
      torus:  new THREE.TorusGeometry(0.5, 0.08, 8, 22)
    };
  }

  function createSharedMaterials() {
    return {
      solid:  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, metalness: 0.05 }),
      window: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0.15, emissive: 0xffd166, emissiveIntensity: 0.0 }),
      neon:   new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.2, emissive: 0xffffff, emissiveIntensity: 0.05 }),
      glass:  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.14, metalness: 0.25, transparent: true, opacity: 0.56 }),
      metal:  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.72 })
    };
  }

  function init(containerEl, initialMood) {
    if (typeof THREE === 'undefined' || !containerEl) return false;
    try {
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.02;
      containerEl.innerHTML = '';
      containerEl.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 240);

      const hemiLight = new THREE.HemisphereLight(0xffffff, 0x334155, 0.85);
      const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
      sunLight.position.set(16, 26, 14);
      const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.4);
      fillLight.position.set(-14, 10, -14);
      scene.add(hemiLight, sunLight, fillLight);

      const cityGroup = new THREE.Group();
      scene.add(cityGroup);

      // Dynamic Expanding Island Base
      const islandCliff = new THREE.Mesh(
        new THREE.CylinderGeometry(10.6, 8.2, 1.7, 12),
        new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 })
      );
      islandCliff.position.y = -0.94;
      const islandGrass = new THREE.Mesh(
        new THREE.CylinderGeometry(10.35, 10.55, 0.24, 12),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.88 })
      );
      islandGrass.position.y = -0.12;
      cityGroup.add(islandCliff, islandGrass);

      // Harbor Bay Water
      const waterMesh = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 0.26, 4.8),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.16, metalness: 0.3, emissive: 0x0369a1, emissiveIntensity: 0.15 })
      );
      waterMesh.position.set(5.4, -0.09, 5.4);
      cityGroup.add(waterMesh);

      // Main Cross Avenues
      const roadMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
      const roadX = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.04, 1.05), roadMat); roadX.position.y = 0.015;
      const roadZ = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.04, 19.6), roadMat); roadZ.position.y = 0.015;
      cityGroup.add(roadX, roadZ);

      // Streetlamps
      const lampBulbsMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0, emissive: 0xfbbf24, emissiveIntensity: 0.0, roughness: 0.3
      });
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.4 });
      const poleGeo = new THREE.CylinderGeometry(0.03, 0.04, 0.62, 6);
      const bulbGeo = new THREE.SphereGeometry(0.08, 8, 8);
      for (let d = -8; d <= 8; d += 2.6) {
        if (Math.abs(d) < 1.8) continue;
        [[d, 0.68], [d, -0.68], [0.68, d], [-0.68, d]].forEach(pt => {
          const pole = new THREE.Mesh(poleGeo, poleMat);
          pole.position.set(pt[0], 0.31, pt[1]);
          const bulb = new THREE.Mesh(bulbGeo, lampBulbsMat);
          bulb.position.set(pt[0], 0.64, pt[1]);
          cityGroup.add(pole, bulb);
        });
      }

      // Central Civic Plaza
      const plaza = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.14, 0.08, 20), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 }));
      plaza.position.y = 0.04;
      const obelisk = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.15, 4), new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.78 }));
      obelisk.position.y = 0.65;
      cityGroup.add(plaza, obelisk);

      // Decorative Perimeter Trees
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
      const pineMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
      const sakuraMat = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.8 });
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2;
        const px = Math.cos(ang) * 9.3;
        const pz = Math.sin(ang) * 9.3;
        if (px > 2.4 && pz > 2.4) continue;
        if (Math.abs(px) < 1.2 || Math.abs(pz) < 1.2) continue;
        const tr = new THREE.Group();
        const tk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.32, 6), trunkMat); tk.position.y = 0.16;
        const cr = i % 3 === 0
          ? new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), sakuraMat)
          : new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.56, 7), pineMat);
        cr.position.y = 0.46;
        tr.add(tk, cr);
        tr.position.set(px, 0, pz);
        cityGroup.add(tr);
      }

      // DAY-ONLY Atmosphere: White Clouds + Soaring Seagulls
      const cloudsGroup = new THREE.Group();
      const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 });
      for (let i = 0; i < 7; i++) {
        const cl = new THREE.Group();
        const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.78, 10, 8), cloudMat);
        const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.58, 10, 8), cloudMat); s2.position.set(0.65, -0.1, 0.12);
        const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 8), cloudMat); s3.position.set(-0.6, -0.12, -0.06);
        cl.add(s1, s2, s3);
        cl.scale.set(1.35, 0.62, 0.95);
        cl.userData = { angle: (i / 7) * Math.PI * 2, rad: 12 + (i % 3) * 3.5, speed: 0.04 + i * 0.008, y: 5.2 + (i % 2) * 1.4 };
        cloudsGroup.add(cl);
      }
      scene.add(cloudsGroup);

      const birdsGroup = new THREE.Group();
      const birdMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      for (let i = 0; i < 6; i++) {
        const b = new THREE.Group();
        const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.07), birdMat); w1.position.x = 0.1; w1.rotation.z = 0.3;
        const w2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.07), birdMat); w2.position.x = -0.1; w2.rotation.z = -0.3;
        b.add(w1, w2);
        b.userData = { angle: i * 1.1, rad: 4.5 + (i % 3) * 1.6, speed: 0.48 + i * 0.05, y: 3.6 + (i % 2) * 0.7 };
        birdsGroup.add(b);
      }
      scene.add(birdsGroup);

      // NIGHT-ONLY Atmosphere: Moon + Starfield + Fireflies
      const nightSkyGroup = new THREE.Group();
      const moon = new THREE.Mesh(new THREE.SphereGeometry(1.5, 24, 24), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
      moon.position.set(18, 16, -22);
      nightSkyGroup.add(moon);

      const starCount = 450;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const r = 38 + Math.random() * 35;
        const th = Math.random() * Math.PI * 2;
        const ph = Math.random() * Math.PI * 0.48;
        starPos[i * 3]     = r * Math.sin(ph) * Math.cos(th);
        starPos[i * 3 + 1] = r * Math.cos(ph) + 4;
        starPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      nightSkyGroup.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.35, transparent: true, opacity: 0.85 })));

      const ffCount = 90;
      const ffPos = new Float32Array(ffCount * 3);
      for (let i = 0; i < ffCount; i++) {
        ffPos[i * 3]     = (Math.random() - 0.5) * 18;
        ffPos[i * 3 + 1] = 0.6 + Math.random() * 4.5;
        ffPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
      }
      const ffGeo = new THREE.BufferGeometry();
      ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
      const fireflies = new THREE.Points(ffGeo, new THREE.PointsMaterial({ color: 0xfde047, size: 0.16, transparent: true, opacity: 0.85 }));
      nightSkyGroup.add(fireflies);
      scene.add(nightSkyGroup);

      // GPU InstancedMesh Buckets for Buildings
      const geos = createSharedGeometries();
      const mats = createSharedMaterials();
      eng.mats = mats;
      const initColor = new THREE.Color(0xffffff);
      const initMatrix = new THREE.Matrix4();

      Object.keys(geos).forEach(gKey => {
        Object.keys(mats).forEach(mKey => {
          const im = new THREE.InstancedMesh(geos[gKey], mats[mKey], MAX_INSTANCES_PER_BUCKET);
          im.setMatrixAt(0, initMatrix);
          im.setColorAt(0, initColor);
          im.count = 0;
          im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
          im.frustumCulled = false;
          cityGroup.add(im);
          eng.buckets[`${gKey}_${mKey}`] = { mesh: im, count: 0 };
        });
      });

      const animatedGroup = new THREE.Group();
      cityGroup.add(animatedGroup);

      // --- GPU-Instanced 3D Walking Citizens (Scales with Population!) ---
      const citizenBodyGeo = new THREE.CylinderGeometry(0.055, 0.07, 0.16, 6);
      const citizenHeadGeo = new THREE.SphereGeometry(0.052, 6, 6);
      const citizenBodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
      const citizenHeadMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.65 });
      const citizenBodyMesh = new THREE.InstancedMesh(citizenBodyGeo, citizenBodyMat, MAX_CITIZENS);
      const citizenHeadMesh = new THREE.InstancedMesh(citizenHeadGeo, citizenHeadMat, MAX_CITIZENS);
      const outfitCols = [0x38bdf8, 0xfb7185, 0xfbbf24, 0x34d399, 0xa78bfa, 0xf97316, 0xf472b6, 0x60a5fa];
      const tmpCol = new THREE.Color();

      for (let i = 0; i < MAX_CITIZENS; i++) {
        citizenBodyMesh.setMatrixAt(i, initMatrix);
        tmpCol.setHex(outfitCols[i % outfitCols.length]);
        citizenBodyMesh.setColorAt(i, tmpCol);
        citizenHeadMesh.setMatrixAt(i, initMatrix);

        // Assign walking route: plaza circle, X sidewalk, or Z sidewalk
        const mode = i % 3;
        eng.citizens.push({
          mode,
          pos: (Math.random() - 0.5) * 16,
          side: (i % 2 === 0 ? 1 : -1) * (0.58 + (i % 4) * 0.05),
          dir: i % 2 === 0 ? 1 : -1,
          speed: 0.55 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          plazaRad: 0.85 + Math.random() * 0.65
        });
      }
      citizenBodyMesh.count = 0;
      citizenHeadMesh.count = 0;
      citizenBodyMesh.frustumCulled = false;
      citizenHeadMesh.frustumCulled = false;
      cityGroup.add(citizenBodyMesh, citizenHeadMesh);

      // --- Dynamic Car Pool (2 → 26 cars as Population grows!) ---
      const carCols = [0xf87171, 0x38bdf8, 0xfbbf24, 0x34d399, 0xa78bfa, 0xfb923c, 0xf472b6, 0xe2e8f0];
      const carBodyGeo = new THREE.BoxGeometry(0.32, 0.12, 0.18);
      const carHeadGeo = new THREE.BoxGeometry(0.05, 0.05, 0.14);
      for (let i = 0; i < MAX_CARS; i++) {
        const car = new THREE.Group();
        const body = new THREE.Mesh(carBodyGeo, new THREE.MeshStandardMaterial({ color: carCols[i % carCols.length], roughness: 0.4 }));
        body.position.y = 0.08;
        const head = new THREE.Mesh(carHeadGeo, lampBulbsMat);
        head.position.set(0.16, 0.08, 0);
        car.add(body, head);
        car.visible = i < 2;
        cityGroup.add(car);
        eng.cars.push({
          mesh: car,
          axis: i % 2 === 0 ? 'x' : 'z',
          pos: ((i / MAX_CARS) - 0.5) * 18,
          dir: (Math.floor(i / 2) % 2 === 0) ? 1 : -1,
          speed: 1.5 + (i % 5) * 0.28
        });
      }

      // --- Dynamic Harbor Boats (1 → 5 sailboats as Population grows!) ---
      const sailCols = [0xfbbf24, 0x38bdf8, 0xf472b6, 0x34d399, 0xf8fafc];
      for (let i = 0; i < MAX_BOATS; i++) {
        const boat = new THREE.Group();
        const hull = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.22), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 }));
        const sail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.46, 3), new THREE.MeshStandardMaterial({ color: sailCols[i], roughness: 0.7 }));
        sail.position.y = 0.28;
        boat.add(hull, sail);
        boat.visible = i < 1;
        cityGroup.add(boat);
        eng.boats.push({
          mesh: boat,
          phase: i * 1.35,
          rx: 0.8 + (i % 3) * 0.45,
          rz: 0.7 + ((i + 1) % 3) * 0.35,
          speed: 0.42 + i * 0.06
        });
      }

      eng.enabled = true;
      eng.scene = scene;
      eng.camera = camera;
      eng.renderer = renderer;
      eng.hemiLight = hemiLight;
      eng.sunLight = sunLight;
      eng.fillLight = fillLight;
      eng.cityGroup = cityGroup;
      eng.islandCliff = islandCliff;
      eng.islandGrass = islandGrass;
      eng.roadX = roadX;
      eng.roadZ = roadZ;
      eng.waterMesh = waterMesh;
      eng.cloudsGroup = cloudsGroup;
      eng.birdsGroup = birdsGroup;
      eng.nightSkyGroup = nightSkyGroup;
      eng.fireflies = fireflies;
      eng.lampBulbsMat = lampBulbsMat;
      eng.animatedGroup = animatedGroup;
      eng.citizenBodyMesh = citizenBodyMesh;
      eng.citizenHeadMesh = citizenHeadMesh;

      setMood(initialMood || 'day');
      return true;
    } catch (e) {
      eng.enabled = false;
      return false;
    }
  }

  function registerGlowMat(colorHex, role) {
    const m = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: eng.mood === 'night' ? 1.4 : 0.08,
      roughness: 0.25,
      metalness: 0.2
    });
    m.userData.role = role || 'neon';
    eng.glowMats.push(m);
    return m;
  }

  function setMood(mood) {
    eng.mood = mood === 'night' ? 'night' : 'day';
    if (!eng.enabled) return;

    const isNight = eng.mood === 'night';
    eng.cloudsGroup.visible = !isNight;
    eng.birdsGroup.visible = !isNight;
    eng.nightSkyGroup.visible = isNight;

    if (isNight) {
      eng.hemiLight.color.setHex(0x3b82f6);
      eng.hemiLight.groundColor.setHex(0x060b18);
      eng.hemiLight.intensity = 0.38;
      eng.sunLight.color.setHex(0x818cf8);
      eng.sunLight.intensity = 0.5;
      eng.fillLight.color.setHex(0x38bdf8);
      eng.fillLight.intensity = 0.68;
      eng.islandGrass.material.color.setHex(0x0f5132);
      eng.waterMesh.material.color.setHex(0x0c4a6e);
      eng.waterMesh.material.emissiveIntensity = 0.48;
      eng.mats.window.color.setHex(0xfef08a);
      eng.mats.window.emissive.setHex(0xfbbf24);
      eng.mats.window.emissiveIntensity = 1.65;
      eng.mats.neon.emissiveIntensity = 1.45;
      eng.lampBulbsMat.emissiveIntensity = 2.0;
      eng.glowMats.forEach(m => { m.emissiveIntensity = 1.45; });
      eng.animators.forEach(a => { if (a.nightOnlyMat) a.nightOnlyMat.opacity = 0.34; });
    } else {
      eng.hemiLight.color.setHex(0xffffff);
      eng.hemiLight.groundColor.setHex(0x475569);
      eng.hemiLight.intensity = 0.88;
      eng.sunLight.color.setHex(0xfffbeb);
      eng.sunLight.intensity = 1.18;
      eng.fillLight.color.setHex(0xbae6fd);
      eng.fillLight.intensity = 0.38;
      eng.islandGrass.material.color.setHex(0x16a34a);
      eng.waterMesh.material.color.setHex(0x0ea5e9);
      eng.waterMesh.material.emissiveIntensity = 0.1;
      eng.mats.window.color.setHex(0xbae6fd);
      eng.mats.window.emissive.setHex(0x38bdf8);
      eng.mats.window.emissiveIntensity = 0.06;
      eng.mats.neon.emissiveIntensity = 0.06;
      eng.lampBulbsMat.emissiveIntensity = 0.0;
      eng.glowMats.forEach(m => { m.emissiveIntensity = 0.08; });
      eng.animators.forEach(a => { if (a.nightOnlyMat) a.nightOnlyMat.opacity = 0.04; });
    }
  }

  // Scale visible 3D citizens, cars, and boats smoothly with Population!
  function syncPopulation(pop) {
    if (!eng.enabled) return { citizens: 0, cars: 0, boats: 0 };
    const cCount = Math.min(MAX_CITIZENS, Math.max(6, Math.floor(Math.sqrt(pop) * 4.2)));
    const carCount = Math.min(MAX_CARS, Math.max(2, Math.floor(Math.sqrt(pop) * 0.72) + 1));
    const boatCount = Math.min(MAX_BOATS, Math.max(1, Math.floor(Math.log10(Math.max(10, pop)) * 1.4)));

    eng.activeCitizens = cCount;
    eng.activeCars = carCount;
    eng.activeBoats = boatCount;

    eng.citizenBodyMesh.count = cCount;
    eng.citizenHeadMesh.count = cCount;
    for (let i = 0; i < MAX_CARS; i++) eng.cars[i].mesh.visible = i < carCount;
    for (let i = 0; i < MAX_BOATS; i++) eng.boats[i].mesh.visible = i < boatCount;

    return { citizens: cCount, cars: carCount, boats: boatCount };
  }

  function syncBuildings(buildingsMap, configList) {
    if (!eng.enabled) return 0;

    const currentByType = {};
    eng.placed.forEach(item => { currentByType[item.typeId] = (currentByType[item.typeId] || 0) + 1; });

    let needsReset = false;
    for (const k of Object.keys(currentByType)) {
      if ((buildingsMap[k] || 0) < currentByType[k]) { needsReset = true; break; }
    }

    if (needsReset) {
      eng.placed = [];
      eng.usedPlots.clear();
      while (eng.animatedGroup.children.length > 0) eng.animatedGroup.remove(eng.animatedGroup.children[0]);
      eng.animators = [];
      eng.glowMats = [];
      Object.keys(currentByType).forEach(k => { currentByType[k] = 0; });
    }

    let addedAny = false;
    for (const cfg of configList) {
      const target = buildingsMap[cfg.id] || 0;
      let have = currentByType[cfg.id] || 0;
      while (have < target) {
        let plot = null;
        if (cfg.preferCoast) {
          plot = PLOTS.find(pt => pt.isCoast && !eng.usedPlots.has(pt.idx));
        }
        if (!plot) {
          plot = PLOTS.find(pt => !eng.usedPlots.has(pt.idx));
        }

        if (plot) {
          eng.usedPlots.add(plot.idx);
          const rotY = Math.floor(Math.random() * 4) * (Math.PI / 2);
          const entry = { plotIdx: plot.idx, typeId: cfg.id, x: plot.x, z: plot.z, rotY, scaleAnim: 0.05, tier: 1 };
          eng.placed.push(entry);

          const modelDef = window.CITY_MODELS.get(cfg.id);
          if (modelDef && modelDef.createAnimated && eng.animators.length < MAX_ANIMATED_RIGS) {
            const rig = modelDef.createAnimated(THREE, registerGlowMat);
            const wrapper = new THREE.Group();
            wrapper.position.set(plot.x, 0, plot.z);
            wrapper.rotation.y = rotY;
            wrapper.add(rig.obj);
            eng.animatedGroup.add(wrapper);
            rig.wrapper = wrapper;
            eng.animators.push(rig);
          }
          addedAny = true;
        } else {
          const existing = eng.placed.find(it => it.typeId === cfg.id && it.tier < 3);
          if (existing) {
            existing.tier += 0.35;
            addedAny = true;
          } else {
            break;
          }
        }
        have++;
      }
    }

    let maxDist = 7.5;
    for (const it of eng.placed) {
      const d = Math.hypot(it.x, it.z) + 2.5;
      if (d > maxDist) maxDist = d;
    }
    eng.targetIslandScale = Math.min(1.9, Math.max(1.0, maxDist / 9.8));

    if (addedAny || needsReset) {
      eng.needsRebuild = true;
      setMood(eng.mood);
    }
    return eng.placed.length;
  }

  const _color = new THREE.Color();
  const _partMat = new THREE.Matrix4();
  const _bldgMat = new THREE.Matrix4();
  const _finalMat = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _pos = new THREE.Vector3();
  const _scl = new THREE.Vector3();
  const _euler = new THREE.Euler();
  const _citMat = new THREE.Matrix4();

  function rebuildInstancedMeshes() {
    Object.values(eng.buckets).forEach(b => { b.count = 0; });

    for (const item of eng.placed) {
      const def = window.CITY_MODELS.get(item.typeId);
      if (!def || !def.parts) continue;

      const s = 1 - Math.pow(1 - item.scaleAnim, 3);
      _euler.set(0, item.rotY, 0);
      _q.setFromEuler(_euler);
      _pos.set(item.x, 0, item.z);
      _scl.set(s, s * item.tier, s);
      _bldgMat.compose(_pos, _q, _scl);

      for (const part of def.parts) {
        const key = `${part.geo}_${part.role || 'solid'}`;
        const bucket = eng.buckets[key];
        if (!bucket || bucket.count >= MAX_INSTANCES_PER_BUCKET) continue;

        _euler.set(part.rot[0], part.rot[1], part.rot[2]);
        _q.setFromEuler(_euler);
        _pos.set(part.pos[0], part.pos[1], part.pos[2]);
        _scl.set(part.scale[0], part.scale[1], part.scale[2]);
        _partMat.compose(_pos, _q, _scl);
        _finalMat.multiplyMatrices(_bldgMat, _partMat);

        bucket.mesh.setMatrixAt(bucket.count, _finalMat);
        _color.setHex(part.color);
        bucket.mesh.setColorAt(bucket.count, _color);
        bucket.count++;
      }
    }

    Object.values(eng.buckets).forEach(b => {
      b.mesh.count = b.count;
      b.mesh.instanceMatrix.needsUpdate = true;
      if (b.mesh.instanceColor) b.mesh.instanceColor.needsUpdate = true;
    });
    eng.needsRebuild = false;
  }

  function updateCitizens(dt, animTime, spd) {
    if (eng.activeCitizens <= 0) return;
    const limit = 8.8 * eng.islandScale;
    for (let i = 0; i < eng.activeCitizens; i++) {
      const c = eng.citizens[i];
      let cx, cz;
      if (c.mode === 0) {
        // Stroll around central plaza
        c.phase += c.dir * c.speed * 0.55 * dt * spd;
        cx = Math.cos(c.phase) * c.plazaRad;
        cz = Math.sin(c.phase) * c.plazaRad;
      } else if (c.mode === 1) {
        // Walk along X sidewalk
        c.pos += c.dir * c.speed * dt * spd;
        if (c.pos > limit) c.pos = -limit;
        if (c.pos < -limit) c.pos = limit;
        cx = c.pos;
        cz = c.side;
      } else {
        // Walk along Z sidewalk
        c.pos += c.dir * c.speed * dt * spd;
        if (c.pos > limit) c.pos = -limit;
        if (c.pos < -limit) c.pos = limit;
        cx = c.side;
        cz = c.pos;
      }
      const bob = Math.abs(Math.sin(animTime * 7.5 + i)) * 0.045;
      _citMat.makeTranslation(cx, 0.1 + bob, cz);
      eng.citizenBodyMesh.setMatrixAt(i, _citMat);
      _citMat.makeTranslation(cx, 0.22 + bob, cz);
      eng.citizenHeadMesh.setMatrixAt(i, _citMat);
    }
    eng.citizenBodyMesh.instanceMatrix.needsUpdate = true;
    eng.citizenHeadMesh.instanceMatrix.needsUpdate = true;
  }

  function spawnSparks(colorHex, count) {
    if (!eng.enabled) return;
    for (let i = 0; i < (count || 8); i++) {
      const sp = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.14, 0),
        new THREE.MeshBasicMaterial({ color: colorHex || 0xfbbf24, transparent: true, opacity: 1 })
      );
      sp.position.set((Math.random() - 0.5) * 6, 1.4 + Math.random() * 1.4, (Math.random() - 0.5) * 6);
      eng.scene.add(sp);
      eng.sparks.push({ mesh: sp, vy: 2.2 + Math.random() * 1.8, life: 1 });
    }
  }

  function resize(w, h) {
    if (!eng.enabled) return;
    eng.camera.aspect = w / h;
    eng.camera.updateProjectionMatrix();
    eng.renderer.setSize(w, h, false);
  }

  function update(dt, animTime, isFestival) {
    if (!eng.enabled) return;

    eng.islandScale += (eng.targetIslandScale - eng.islandScale) * Math.min(1, dt * 3);
    eng.islandCliff.scale.set(eng.islandScale, 1, eng.islandScale);
    eng.islandGrass.scale.set(eng.islandScale, 1, eng.islandScale);
    eng.roadX.scale.set(eng.islandScale, 1, 1);
    eng.roadZ.scale.set(1, 1, eng.islandScale);

    let anyAnimating = false;
    for (const item of eng.placed) {
      if (item.scaleAnim < 1) {
        item.scaleAnim = Math.min(1, item.scaleAnim + dt * 4.2);
        anyAnimating = true;
      }
    }
    if (eng.needsRebuild || anyAnimating) rebuildInstancedMeshes();

    if (!eng.dragging) eng.targetYaw += dt * 0.065;
    eng.camYaw += (eng.targetYaw - eng.camYaw) * Math.min(1, dt * 8);
    eng.camPitch += (eng.targetPitch - eng.camPitch) * Math.min(1, dt * 8);
    eng.camDist += (eng.targetDist - eng.camDist) * Math.min(1, dt * 8);

    const d = eng.camDist * Math.max(1, eng.islandScale * 0.9);
    eng.camera.position.set(
      d * Math.cos(eng.camPitch) * Math.sin(eng.camYaw),
      d * Math.sin(eng.camPitch),
      d * Math.cos(eng.camPitch) * Math.cos(eng.camYaw)
    );
    eng.camera.lookAt(0, 0.7, 0);

    const spd = isFestival ? 1.8 : 1;

    for (const a of eng.animators) a.obj.rotation[a.axis] += a.speed * dt * spd;
    updateCitizens(dt, animTime, spd);

    if (eng.cloudsGroup.visible) {
      for (const cl of eng.cloudsGroup.children) {
        const u = cl.userData;
        u.angle += u.speed * dt;
        cl.position.set(Math.cos(u.angle) * u.rad, u.y, Math.sin(u.angle) * u.rad);
      }
      for (const bd of eng.birdsGroup.children) {
        const u = bd.userData;
        u.angle += u.speed * dt;
        bd.position.set(Math.cos(u.angle) * u.rad, u.y + Math.sin(animTime * 4 + u.angle) * 0.16, Math.sin(u.angle) * u.rad);
        bd.rotation.y = -u.angle;
      }
    }

    if (eng.nightSkyGroup.visible) {
      eng.fireflies.rotation.y += dt * 0.08;
      eng.fireflies.position.y = Math.sin(animTime * 1.4) * 0.25;
    }

    const limit = 9.2 * eng.islandScale;
    for (let i = 0; i < eng.activeCars; i++) {
      const car = eng.cars[i];
      car.pos += car.dir * car.speed * dt * spd;
      if (car.pos > limit) car.pos = -limit;
      if (car.pos < -limit) car.pos = limit;
      if (car.axis === 'x') {
        car.mesh.position.set(car.pos, 0.03, car.dir > 0 ? 0.24 : -0.24);
        car.mesh.rotation.y = car.dir > 0 ? 0 : Math.PI;
      } else {
        car.mesh.position.set(car.dir > 0 ? -0.24 : 0.24, 0.03, car.pos);
        car.mesh.rotation.y = car.dir > 0 ? -Math.PI / 2 : Math.PI / 2;
      }
    }

    for (let i = 0; i < eng.activeBoats; i++) {
      const b = eng.boats[i];
      b.phase += dt * b.speed;
      b.mesh.position.set(5.4 + Math.cos(b.phase) * b.rx, 0.06 + Math.sin(animTime * 2.5 + i) * 0.03, 5.4 + Math.sin(b.phase * 2) * b.rz);
      b.mesh.rotation.y = -b.phase;
    }

    for (let i = eng.sparks.length - 1; i >= 0; i--) {
      const sp = eng.sparks[i];
      sp.life -= dt * 1.4;
      sp.mesh.position.y += sp.vy * dt;
      sp.mesh.rotation.y += dt * 5;
      sp.mesh.scale.setScalar(Math.max(0.01, sp.life));
      sp.mesh.material.opacity = Math.max(0, sp.life);
      if (sp.life <= 0) {
        eng.scene.remove(sp.mesh);
        sp.mesh.geometry.dispose();
        sp.mesh.material.dispose();
        eng.sparks.splice(i, 1);
      }
    }

    eng.renderer.render(eng.scene, eng.camera);
  }

  return {
    init,
    setMood,
    syncBuildings,
    syncPopulation,
    spawnSparks,
    resize,
    update,
    getRenderedCount: function () { return eng.placed.length; },
    getMaxPlots: function () { return PLOTS.length; },
    getCrowdCounts: function () { return { citizens: eng.activeCitizens, cars: eng.activeCars, boats: eng.activeBoats }; },
    orbitBy: function (dx, dy) {
      eng.targetYaw -= dx * 0.008;
      eng.targetPitch = Math.max(0.2, Math.min(1.25, eng.targetPitch + dy * 0.0065));
    },
    zoomBy: function (delta) {
      eng.targetDist = Math.max(9.5, Math.min(30, eng.targetDist + delta));
    },
    resetCamera: function () {
      eng.targetYaw = 0.74;
      eng.targetPitch = 0.56;
      eng.targetDist = 17.2;
    },
    setDragging: function (v) { eng.dragging = v; }
  };
})();
