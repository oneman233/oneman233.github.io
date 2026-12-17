// =========================================================================
// 主游戏引擎：Three.js 场景、交互、经济、飞升、存档与全动画循环
// =========================================================================
(() => {
  'use strict';
  const { UPGRADES, SAVE_KEY, PLANET_RADIUS, STAR_POS, CAM_PRESETS, MAX_VISUALS } = DG;

  let state = {
    energy: 0, totalEnergy: 0, runEnergy: 0, clicks: 0, darkMatter: 0,
    counts: {}, muted: false, lastTick: Date.now()
  };
  UPGRADES.forEach(u => state.counts[u.id] = 0);

  let activeTab = 'surface';
  let buyMode = 1;
  let combo = 1.0, comboTimer = 0;

  // --- Formatters & Math ---
  const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd'];
  function fmt(n) {
    if (!isFinite(n) || isNaN(n)) return '0';
    if (n < 1000) return n < 10 && n % 1 !== 0 ? n.toFixed(1) : Math.floor(n).toString();
    const tier = Math.floor(Math.log10(Math.abs(n)) / 3);
    if (tier <= 0) return Math.floor(n).toString();
    if (tier >= SUFFIXES.length) return n.toExponential(2);
    const s = n / Math.pow(10, tier * 3);
    return (s >= 100 ? s.toFixed(0) : s >= 10 ? s.toFixed(1) : s.toFixed(2)) + SUFFIXES[tier];
  }
  function getCost(u, offset = 0) {
    return Math.floor(u.baseCost * Math.pow(u.scale, (state.counts[u.id] || 0) + offset));
  }
  function getBulk(u, mode) {
    const cur = state.counts[u.id] || 0;
    if (u.max && cur >= u.max) return { qty: 0, cost: 0, maxed: true };
    const limit = u.max ? u.max - cur : (mode === 'max' ? 200 : mode);
    if (mode !== 'max') {
      let sum = 0;
      for (let i = 0; i < limit; i++) sum += getCost(u, i);
      return { qty: limit, cost: sum, maxed: false };
    }
    let qty = 0, sum = 0;
    while (qty < limit) {
      const next = getCost(u, qty);
      if (sum + next > state.energy && qty > 0) break;
      if (sum + next > state.energy && qty === 0) return { qty: 1, cost: next, maxed: false };
      sum += next; qty++;
    }
    return { qty, cost: sum, maxed: false };
  }
  function getMults() {
    const c = state.counts;
    let global = 1 + state.darkMatter * 0.5;
    if (c.ai_logistics) global *= 1.5;
    if (c.dark_matter_tap) global *= 2;
    if (c.kardashev_burst) global *= 3;
    return {
      global,
      surface: c.nano_assembly ? 2 : 1,
      orbit: c.zero_g_forging ? 2 : 1,
      dyson: c.stellar_optics ? 2 : 1,
      clickMult: (c.auto_clicker ? 3 : 1) * (c.plasma_tools ? 4 : 1)
    };
  }
  function getEPS() {
    const m = getMults();
    let total = 0;
    for (const u of UPGRADES) {
      if (!u.eps || !state.counts[u.id]) continue;
      const cm = u.cat === 'surface' ? m.surface : u.cat === 'orbit' ? m.orbit : m.dyson;
      total += u.eps * state.counts[u.id] * cm;
    }
    return total * m.global;
  }
  function getClickPower() {
    const m = getMults();
    const base = 1 + getEPS() * (state.counts.dark_matter_tap ? 0.08 : 0.03);
    return Math.max(1, base * m.clickMult * (1 + state.darkMatter * 0.5));
  }
  function getKardashev() {
    const score = Math.log10(Math.max(1, getEPS())) / 6.5;
    if (score < 1) return `I-${score.toFixed(2)}`;
    if (score < 2) return `II-${(score - 1).toFixed(2)}`;
    return `III-${(score - 2).toFixed(2)}`;
  }
  function getPrestigeGain() {
    return state.runEnergy < 1e7 ? 0 : Math.floor(Math.pow(state.runEnergy / 1e7, 0.42));
  }

  // --- Three.js Scene Setup ---
  const container = document.getElementById('canvas-container');
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x030712, 0.008);

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 400);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0x334155, 1.05));
  scene.add(new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 0.72));
  const sunLight = new THREE.DirectionalLight(0xfff1d6, 2.35);
  sunLight.position.set(28, 12, 22);
  scene.add(sunLight);
  const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
  rimLight.position.set(-22, -8, -18);
  scene.add(rimLight);

  // Starfield
  (function buildStars() {
    const geo = new THREE.BufferGeometry();
    const count = 3800;
    const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
    const pal = [0xe0f2fe, 0xffffff, 0xfef3c7, 0xc4b5fd, 0x93c5fd].map(h => new THREE.Color(h));
    for (let i = 0; i < count; i++) {
      const r = 75 + Math.random() * 145;
      const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      pos[i * 3 + 2] = r * Math.cos(ph);
      const c = pal[Math.floor(Math.random() * pal.length)];
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.56, vertexColors: true, transparent: true, opacity: 0.92 })));
  })();

  // Host Star
  const sunGroup = new THREE.Group();
  sunGroup.position.copy(STAR_POS);
  sunGroup.add(new THREE.Mesh(new THREE.SphereGeometry(5.5, 32, 32), new THREE.MeshBasicMaterial({ color: 0xfff3c4 })));
  sunGroup.add(new THREE.Mesh(new THREE.SphereGeometry(8.1, 32, 32), new THREE.ShaderMaterial({
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide,
    vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying vec3 vN; void main(){ float i = pow(0.68 - dot(vN, vec3(0,0,1)), 2.2); gl_FragColor = vec4(1.0, 0.72, 0.25, 1.0) * i * 1.45; }`
  })));
  scene.add(sunGroup);

  // Planet Root
  const planetRoot = new THREE.Group();
  scene.add(planetRoot);
  const planetMaps = DG.textures.createPlanetMaps();
  const planetMat = new THREE.MeshStandardMaterial({
    map: planetMaps.map, bumpMap: planetMaps.bumpMap, bumpScale: 0.085,
    emissiveMap: planetMaps.emissiveMap, emissive: new THREE.Color(0xffb84d),
    emissiveIntensity: 0.25, roughness: 0.72, metalness: 0.1
  });
  const planetMesh = new THREE.Mesh(new THREE.SphereGeometry(PLANET_RADIUS, 64, 64), planetMat);
  planetRoot.add(planetMesh);

  const cloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(PLANET_RADIUS * 1.022, 48, 48),
    new THREE.MeshStandardMaterial({ map: DG.textures.createCloudMap(), transparent: true, opacity: 0.78, depthWrite: false, roughness: 1 })
  );
  planetRoot.add(cloudMesh);

  const atmoMat = new THREE.ShaderMaterial({
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide,
    uniforms: { glowColor: { value: new THREE.Color(0x38bdf8) } },
    vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 glowColor; varying vec3 vN; void main(){ float i = pow(0.66 - dot(vN, vec3(0,0,1)), 3.2); gl_FragColor = vec4(glowColor, 1.0) * i * 1.28; }`
  });
  planetRoot.add(new THREE.Mesh(new THREE.SphereGeometry(PLANET_RADIUS * 1.13, 48, 48), atmoMat));

  const surfaceGroup = new THREE.Group(); planetRoot.add(surfaceGroup);
  const orbitRoot = new THREE.Group(); scene.add(orbitRoot);
  const megaRoot = new THREE.Group(); scene.add(megaRoot);

  // Shared PBR Materials
  const MAT = {
    gold: new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2, emissive: 0x78350f, emissiveIntensity: 0.22 }),
    white: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.35, roughness: 0.32 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.15, roughness: 0.85 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.86, roughness: 0.28 }),
    solarGrid: new THREE.MeshStandardMaterial({ map: DG.textures.createSolarPanelMap(), metalness: 0.72, roughness: 0.18, emissive: 0x0c4a6e, emissiveIntensity: 0.4 }),
    windowTower: new THREE.MeshStandardMaterial({ map: DG.textures.createBuildingWindowMap(), emissiveMap: DG.textures.createBuildingWindowMap(), emissive: 0xffffff, emissiveIntensity: 0.55, metalness: 0.5, roughness: 0.3 }),
    moonMap: DG.textures.createMoonMap(),
    cyanGlow: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    emeraldGlow: new THREE.MeshBasicMaterial({ color: 0x34d399 }),
    orangeGlow: new THREE.MeshBasicMaterial({ color: 0xf97316 }),
    purpleGlow: new THREE.MeshBasicMaterial({ color: 0xc084fc }),
    redBeacon: new THREE.MeshBasicMaterial({ color: 0xef4444 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.46, metalness: 0.2, roughness: 0.1, emissive: 0x0ea5e9, emissiveIntensity: 0.2 })
  };

  // Shared Scene Context passed into model modules
  const modelGroups = {}, spawnedCounts = {};
  const animatedItems = [], clickDrones = [], shockwaves = [];
  const techVfxApplied = {}, techVfxGroups = {};

  function getModelGroup(key, parent) {
    if (!modelGroups[key]) {
      const g = new THREE.Group();
      modelGroups[key] = g;
      parent.add(g);
    }
    return modelGroups[key];
  }
  function placeOnSurface(obj, latRad, lonRad, r = PLANET_RADIUS) {
    const x = r * Math.cos(latRad) * Math.cos(lonRad);
    const y = r * Math.sin(latRad);
    const z = r * Math.cos(latRad) * Math.sin(lonRad);
    obj.position.set(x, y, z);
    obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, z).normalize());
  }
  function pseudoRand(seed) {
    const x = Math.sin(seed * 91.3458 + 47.11) * 47453.5453;
    return x - Math.floor(x);
  }

  const sceneCtx = {
    PLANET_RADIUS, STAR_POS, MAT, surfaceGroup, orbitRoot, megaRoot, planetRoot, atmoMat,
    getModelGroup, placeOnSurface, pseudoRand, animatedItems, clickDrones, techVfxApplied, techVfxGroups
  };

  function syncModel(u) {
    if (u.cat === 'tech') {
      if (state.counts[u.id]) DG.models.applyTechVFX(u.id, sceneCtx);
      return;
    }
    const target = state.counts[u.id] || 0;
    const cur = spawnedCounts[u.id] || 0;
    if (target <= cur) return;
    const cap = MAX_VISUALS[u.id] || 0;
    if (cur >= cap) { spawnedCounts[u.id] = target; return; }
    const toAdd = Math.min(target, cap) - cur;
    for (let i = 0; i < toAdd; i++) {
      const idx = cur + i;
      if (u.cat === 'surface') (u.v2 ? DG.models.spawnSurface2 : DG.models.spawnSurface)(u.id, idx, sceneCtx);
      else if (u.cat === 'orbit') (u.v2 ? DG.models.spawnOrbit2 : DG.models.spawnOrbit)(u.id, idx, sceneCtx);
      else if (u.cat === 'dyson') (u.v2 ? DG.models.spawnDyson2 : DG.models.spawnDyson)(u.id, idx, sceneCtx);
    }
    spawnedCounts[u.id] = Math.min(target, cap);
    const surfTotal = UPGRADES.filter(x => x.cat === 'surface').reduce((a, x) => a + (state.counts[x.id] || 0), 0);
    planetMat.emissiveIntensity = Math.min(1.7, 0.25 + surfTotal * 0.032);
  }

  // Click Shockwave (Upgraded by plasma_tools)
  function spawnShockwave(point) {
    const normal = point.clone().normalize();
    const hasPlasma = Boolean(state.counts.plasma_tools);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.08, hasPlasma ? 0.24 : 0.18, 28),
      new THREE.MeshBasicMaterial({ color: hasPlasma ? 0xf97316 : 0x38bdf8, transparent: true, opacity: 0.95, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
    );
    ring.position.copy(point.clone().multiplyScalar(1.018));
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    planetRoot.add(ring);
    shockwaves.push({ mesh: ring, age: 0, maxAge: hasPlasma ? 0.68 : 0.55, maxScale: hasPlasma ? 7.2 : 5.2 });
    if (hasPlasma) {
      const inner = new THREE.Mesh(
        new THREE.RingGeometry(0.05, 0.14, 24),
        new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.95, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
      );
      inner.position.copy(point.clone().multiplyScalar(1.022));
      inner.quaternion.copy(ring.quaternion);
      planetRoot.add(inner);
      shockwaves.push({ mesh: inner, age: 0, maxAge: 0.45, maxScale: 4.4 });
    }
  }

  // Floating DOM numbers
  const floatLayer = document.getElementById('float-layer');
  function spawnFloat(x, y, text, color = '#7dd3fc') {
    const el = document.createElement('div');
    el.className = 'float-num text-sm sm:text-base';
    el.textContent = text; el.style.left = `${x}px`; el.style.top = `${y}px`; el.style.color = color;
    floatLayer.appendChild(el);
    setTimeout(() => el.remove(), 920);
  }
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.style.opacity = '1';
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { t.style.opacity = '0'; }, 2400);
  }

  // --- Camera Controls ---
  let camTheta = 0.65, camPhi = 1.25, camRadius = 15.5;
  let targetTheta = 0.65, targetPhi = 1.25, targetRadius = 15.5;
  let autoRotate = true, isDragging = false, dragMoved = false, prevX = 0, prevY = 0, planetBounce = 0;
  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();

  function updateCam() {
    camera.position.set(
      camRadius * Math.sin(camPhi) * Math.sin(camTheta),
      camRadius * Math.cos(camPhi),
      camRadius * Math.sin(camPhi) * Math.cos(camTheta)
    );
    camera.lookAt(0, 0, 0);
  }
  updateCam();

  container.addEventListener('pointerdown', (e) => { isDragging = true; dragMoved = false; prevX = e.clientX; prevY = e.clientY; });
  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevX, dy = e.clientY - prevY;
    if (Math.hypot(dx, dy) > 4) dragMoved = true;
    targetTheta -= dx * 0.006;
    targetPhi = Math.max(0.22, Math.min(Math.PI - 0.22, targetPhi - dy * 0.006));
    prevX = e.clientX; prevY = e.clientY;
  });
  window.addEventListener('pointerup', (e) => {
    if (isDragging && !dragMoved) {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(planetMesh, false);
      if (hits.length > 0) {
        combo = Math.min(5.0, combo + 0.25); comboTimer = 2.6;
        const gain = getClickPower() * combo;
        state.energy += gain; state.totalEnergy += gain; state.runEnergy += gain; state.clicks++;
        planetBounce = 0.055;
        spawnShockwave(planetRoot.worldToLocal(hits[0].point.clone()));
        spawnFloat(e.clientX, e.clientY - 10, `+${fmt(gain)}`, combo >= 3 ? '#fbbf24' : '#7dd3fc');
        DG.audio.click(combo);
        updateHUD();
      }
    }
    isDragging = false;
  });
  container.addEventListener('wheel', (e) => {
    e.preventDefault();
    targetRadius = Math.max(4.8, Math.min(48, targetRadius + e.deltaY * 0.015));
  }, { passive: false });

  let pinchDist = null;
  container.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
  }, { passive: true });
  container.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchDist) {
      const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      targetRadius = Math.max(4.8, Math.min(48, targetRadius - (d - pinchDist) * 0.04));
      pinchDist = d;
    }
  }, { passive: true });
  container.addEventListener('touchend', () => { pinchDist = null; });

  // Golden Comet
  const cometEl = document.getElementById('golden-comet');
  let cometActive = false;
  function launchComet() {
    if (cometActive) return;
    cometActive = true;
    const startY = 18 + Math.random() * 55;
    cometEl.style.top = `${startY}%`; cometEl.style.left = '-60px'; cometEl.style.display = 'block';
    const start = performance.now();
    (function move(now) {
      if (!cometActive) return;
      const t = (now - start) / 9000;
      if (t >= 1) { cometEl.style.display = 'none'; cometActive = false; return; }
      cometEl.style.left = `${-60 + t * (window.innerWidth + 120)}px`;
      cometEl.style.top = `${startY + Math.sin(t * Math.PI * 2) * 8}%`;
      requestAnimationFrame(move);
    })(start);
  }
  (function sched() { setTimeout(() => { if (!document.hidden) launchComet(); sched(); }, 45000 + Math.random() * 40000); })();
  cometEl.addEventListener('click', (e) => {
    if (!cometActive) return;
    cometActive = false; cometEl.style.display = 'none';
    const bonus = Math.max(500, getEPS() * 25 + getClickPower() * 40);
    state.energy += bonus; state.totalEnergy += bonus; state.runEnergy += bonus;
    spawnFloat(e.clientX, e.clientY, `☄️ +${fmt(bonus)}!`, '#fde047');
    showToast(`捕获高能彗星！获得 ${fmt(bonus)} 星能`);
    DG.audio.comet(); updateHUD();
  });

  // --- UI Rendering ---
  const listEl = document.getElementById('upgrade-list');
  function renderUpgrades() {
    listEl.innerHTML = '';
    const m = getMults();
    for (const u of UPGRADES.filter(x => x.cat === activeTab)) {
      const cnt = state.counts[u.id] || 0;
      const b = getBulk(u, buyMode);
      const ok = !b.maxed && state.energy >= b.cost;
      const unitEps = u.eps ? u.eps * (u.cat === 'surface' ? m.surface : u.cat === 'orbit' ? m.orbit : m.dyson) * m.global : 0;
      const card = document.createElement('button');
      card.className = `glass-card w-full text-left rounded-2xl p-2.5 flex items-center gap-2.5 ${b.maxed ? 'purchased cursor-default' : ok ? 'affordable cursor-pointer' : 'opacity-65 cursor-not-allowed'}`;
      card.dataset.id = u.id;
      card.innerHTML = `
        <div class="w-10 h-10 rounded-xl bg-slate-900/90 border border-slate-700/70 flex items-center justify-center text-xl shrink-0">${u.icon}</div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-1">
            <span class="text-xs font-bold text-white truncate">${u.name}</span>
            <span class="text-[11px] font-extrabold tabular px-1.5 py-0.5 rounded-md ${b.maxed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800/90 text-cyan-200'}">${b.maxed ? '已掌握' : `Lv.${cnt}`}</span>
          </div>
          <div class="text-[10px] text-slate-400 truncate mt-0.5">${u.desc}</div>
          <div class="flex items-center justify-between mt-1.5 text-[10px] tabular">
            <span class="text-emerald-300 font-semibold">${u.eps ? `+${fmt(unitEps)}/s` : u.effectText}</span>
            <span class="${b.maxed ? 'text-emerald-400' : ok ? 'text-amber-300 font-bold' : 'text-rose-300'}">${b.maxed ? '已完成' : `⚡ ${fmt(b.cost)}${b.qty > 1 ? ` (×${b.qty})` : ''}`}</span>
          </div>
        </div>`;
      card.addEventListener('click', () => {
        const blk = getBulk(u, buyMode);
        if (blk.maxed || state.energy < blk.cost || blk.qty <= 0) return;
        state.energy -= blk.cost;
        state.counts[u.id] = (state.counts[u.id] || 0) + blk.qty;
        syncModel(u);
        if (u.cat === 'tech') { DG.audio.tech(); showToast(`研究完成：${u.name}（${u.effectText}）`); }
        else DG.audio.build();
        updateHUD(); renderUpgrades(); saveGame();
      });
      listEl.appendChild(card);
    }
  }

  function updateHUD() {
    document.getElementById('stat-energy').textContent = fmt(state.energy);
    document.getElementById('stat-eps').textContent = `+${fmt(getEPS())} /s`;
    document.getElementById('stat-click').textContent = `+${fmt(getClickPower() * combo)}`;
    document.getElementById('stat-kardashev').textContent = getKardashev();
    const dmBadge = document.getElementById('dm-badge');
    if (state.darkMatter > 0) { dmBadge.classList.remove('hidden'); document.getElementById('stat-dm').textContent = fmt(state.darkMatter); }
    else dmBadge.classList.add('hidden');
    document.getElementById('total-upgrades-count').textContent = `${UPGRADES.filter(u => state.counts[u.id] > 0).length} / ${UPGRADES.length}`;
    document.getElementById('total-buildings').textContent = UPGRADES.filter(u => u.cat !== 'tech').reduce((a, u) => a + (state.counts[u.id] || 0), 0);
    document.getElementById('panel-toggle-badge').textContent = UPGRADES.filter(u => { const b = getBulk(u, 1); return !b.maxed && state.energy >= b.cost; }).length;

    const cw = document.getElementById('combo-wrap');
    if (combo > 1.05) {
      cw.style.opacity = '1';
      document.getElementById('combo-text').textContent = `连击 ×${combo.toFixed(1)}`;
      document.getElementById('combo-bar').style.width = `${((combo - 1) / 4) * 100}%`;
    } else cw.style.opacity = '0';

    const h = document.getElementById('milestone-hint');
    if (!state.counts.mining_rig) h.textContent = '目标：建造深地钻井观看往复动画';
    else if (!state.counts.space_elevator) h.textContent = '目标：建造双舱太空电梯连接轨道';
    else if (!state.counts.dyson_ring_inner) h.textContent = '目标：筑造戴森内环与能量光包';
    else if (!state.counts.kugelblitz_core) h.textContent = '目标：点燃奇点黑洞相对论喷流';
    else h.textContent = '全巨构已落成 · 可继续飞升突破';
  }

  // Bind UI Events
  document.querySelectorAll('.tab-btn').forEach(btn => btn.addEventListener('click', () => {
    activeTab = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(b => {
      const a = b.dataset.tab === activeTab;
      b.className = `tab-btn py-1.5 px-1 rounded-xl text-[11px] font-bold transition flex flex-col items-center leading-tight ${a ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40' : 'text-slate-400 hover:bg-white/5 border border-transparent'}`;
    });
    renderUpgrades();
  }));
  document.querySelectorAll('.buy-mode').forEach(btn => btn.addEventListener('click', () => {
    buyMode = btn.dataset.buy === 'max' ? 'max' : parseInt(btn.dataset.buy, 10);
    document.querySelectorAll('.buy-mode').forEach(b => {
      const a = b.dataset.buy === btn.dataset.buy;
      b.className = `buy-mode px-1.5 py-1 rounded ${a ? 'bg-cyan-500/30 text-cyan-200' : 'text-slate-400 hover:text-white'}`;
    });
    renderUpgrades();
  }));
  document.querySelectorAll('.cam-btn').forEach(btn => btn.addEventListener('click', () => {
    const p = CAM_PRESETS[btn.dataset.cam]; if (!p) return;
    targetRadius = p.radius; targetPhi = p.phi;
    document.querySelectorAll('.cam-btn').forEach(b => {
      b.className = `cam-btn px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition ${b === btn ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40' : 'text-slate-300 hover:bg-white/10'}`;
    });
  }));
  document.getElementById('btn-autorotate').addEventListener('click', (e) => {
    autoRotate = !autoRotate;
    e.currentTarget.classList.toggle('text-emerald-300', autoRotate);
    e.currentTarget.classList.toggle('text-slate-400', !autoRotate);
  });
  const panelEl = document.getElementById('upgrade-panel');
  document.getElementById('btn-toggle-panel').addEventListener('click', () => panelEl.classList.toggle('translate-x-[115%]'));
  document.getElementById('btn-close-panel').addEventListener('click', () => panelEl.classList.add('translate-x-[115%]'));
  const muteBtn = document.getElementById('btn-mute');
  muteBtn.addEventListener('click', () => {
    state.muted = !state.muted; DG.audio.muted = state.muted;
    muteBtn.textContent = state.muted ? '🔇' : '🔊'; saveGame();
  });

  // Prestige Modal
  const pModal = document.getElementById('modal-prestige');
  document.getElementById('btn-prestige').addEventListener('click', () => {
    const g = getPrestigeGain();
    document.getElementById('prestige-cur-dm').textContent = fmt(state.darkMatter);
    document.getElementById('prestige-cur-mult').textContent = `全局倍率 ×${(1 + state.darkMatter * 0.5).toFixed(1)}`;
    document.getElementById('prestige-gain-dm').textContent = `+${fmt(g)}`;
    document.getElementById('prestige-next-req').textContent = g > 0 ? `飞升后倍率 ×${(1 + (state.darkMatter + g) * 0.5).toFixed(1)}` : '需本轮累计 10.0M 星能';
    document.getElementById('btn-confirm-prestige').disabled = g <= 0;
    pModal.classList.remove('hidden'); pModal.classList.add('flex');
  });
  document.getElementById('close-prestige').addEventListener('click', () => { pModal.classList.add('hidden'); pModal.classList.remove('flex'); });
  document.getElementById('btn-confirm-prestige').addEventListener('click', () => {
    const g = getPrestigeGain(); if (g <= 0) return;
    state.darkMatter += g; state.energy = 0; state.runEnergy = 0;
    UPGRADES.forEach(u => state.counts[u.id] = 0);
    Object.keys(modelGroups).forEach(k => { if (modelGroups[k].parent) modelGroups[k].parent.remove(modelGroups[k]); delete modelGroups[k]; });
    Object.keys(spawnedCounts).forEach(k => delete spawnedCounts[k]);
    Object.keys(techVfxGroups).forEach(k => { if (techVfxGroups[k].parent) techVfxGroups[k].parent.remove(techVfxGroups[k]); delete techVfxGroups[k]; });
    Object.keys(techVfxApplied).forEach(k => delete techVfxApplied[k]);
    animatedItems.length = 0; clickDrones.forEach(d => orbitRoot.remove(d)); clickDrones.length = 0;
    atmoMat.uniforms.glowColor.value.setHex(0x38bdf8); planetMat.emissiveIntensity = 0.25;
    pModal.classList.add('hidden'); pModal.classList.remove('flex');
    DG.audio.tech(); showToast(`飞升成功！获得 +${fmt(g)} 暗物质结晶`);
    updateHUD(); renderUpgrades(); saveGame();
  });

  // Save Modal
  const sModal = document.getElementById('modal-save'), sTa = document.getElementById('save-textarea'), rBox = document.getElementById('reset-confirm-box');
  document.getElementById('btn-save-modal').addEventListener('click', () => { rBox.classList.add('hidden'); sTa.value = ''; sModal.classList.remove('hidden'); sModal.classList.add('flex'); });
  document.getElementById('close-save').addEventListener('click', () => { sModal.classList.add('hidden'); sModal.classList.remove('flex'); });
  document.getElementById('btn-manual-save').addEventListener('click', () => { saveGame(); showToast('已手动保存进度'); });
  document.getElementById('btn-export-save').addEventListener('click', () => {
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    sTa.value = code; sTa.select();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).catch(() => document.execCommand('copy'));
      else document.execCommand('copy');
      showToast('存档代码已导出并复制');
    } catch { showToast('存档已生成，请手动复制'); }
  });
  document.getElementById('btn-import-save').addEventListener('click', () => {
    const raw = sTa.value.trim(); if (!raw) return showToast('请先粘贴存档代码');
    try {
      const p = JSON.parse(decodeURIComponent(escape(atob(raw))));
      if (typeof p.energy !== 'number' || !p.counts) throw new Error();
      applyLoaded(p); saveGame(); sModal.classList.add('hidden'); sModal.classList.remove('flex'); showToast('存档导入成功！');
    } catch { showToast('存档代码格式无效'); }
  });
  document.getElementById('btn-hard-reset').addEventListener('click', () => rBox.classList.remove('hidden'));
  document.getElementById('btn-cancel-hard-reset').addEventListener('click', () => rBox.classList.add('hidden'));
  document.getElementById('btn-confirm-hard-reset').addEventListener('click', () => { try { localStorage.removeItem(SAVE_KEY); } catch {} location.reload(); });

  function saveGame() {
    state.lastTick = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      document.getElementById('save-indicator').textContent = '已保存 ' + new Date().toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {}
  }
  function applyLoaded(p) {
    state.energy = Number(p.energy) || 0; state.totalEnergy = Number(p.totalEnergy) || 0;
    state.runEnergy = Number(p.runEnergy) || 0; state.clicks = Number(p.clicks) || 0;
    state.darkMatter = Number(p.darkMatter) || 0; state.muted = Boolean(p.muted);
    DG.audio.muted = state.muted; muteBtn.textContent = state.muted ? '🔇' : '🔊';
    UPGRADES.forEach(u => { state.counts[u.id] = Number(p.counts?.[u.id]) || 0; syncModel(u); });
    updateHUD(); renderUpgrades();
  }
  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY); if (!raw) return;
      const p = JSON.parse(raw); applyLoaded(p);
      const elapsed = Math.min(43200, Math.max(0, (Date.now() - (p.lastTick || Date.now())) / 1000));
      if (elapsed > 15 && getEPS() > 0) {
        const gained = getEPS() * elapsed * 0.5;
        state.energy += gained; state.totalEnergy += gained; state.runEnergy += gained;
        showToast(`离线 ${Math.floor(elapsed / 60)} 分钟，回收 ${fmt(gained)} 星能`);
      }
    } catch {}
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // --- Main Animation Loop ---
  let lastFrame = performance.now(), uiTimer = 0, saveTimer = 0, clockTime = 0;
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now; clockTime += dt;

    const eps = getEPS();
    if (eps > 0) { const g = eps * dt; state.energy += g; state.totalEnergy += g; state.runEnergy += g; }
    if (comboTimer > 0) comboTimer -= dt;
    else if (combo > 1) combo = Math.max(1, combo - dt * 1.4);

    if (autoRotate && !isDragging) targetTheta += dt * 0.08;
    camTheta += (targetTheta - camTheta) * Math.min(1, dt * 8);
    camPhi += (targetPhi - camPhi) * Math.min(1, dt * 8);
    camRadius += (targetRadius - camRadius) * Math.min(1, dt * 7);
    updateCam();

    planetRoot.rotation.y += dt * 0.09;
    cloudMesh.rotation.y += dt * 0.04;
    if (planetBounce > 0.001) { planetBounce *= Math.pow(0.001, dt); const s = 1 + planetBounce; planetRoot.scale.set(s, s, s); }
    else planetRoot.scale.set(1, 1, 1);

    for (const a of animatedItems) {
      if (a.type === 'spinZ') a.obj.rotation.z += a.speed * dt;
      else if (a.type === 'spinY') a.obj.rotation.y += a.speed * dt;
      else if (a.type === 'spinX') a.obj.rotation.x += a.speed * dt;
      else if (a.type === 'orbitY') a.obj.rotation.y += a.speed * dt;
      else if (a.type === 'sunTrack') a.obj.rotation.x = Math.sin(clockTime * a.speed + a.phase) * 0.28;
      else if (a.type === 'drillPump') a.obj.position.y = 0.015 + Math.abs(Math.sin(clockTime * a.speed + a.phase)) * 0.095;
      else if (a.type === 'bob') a.obj.position.y = a.baseY + Math.sin(clockTime * a.speed + a.phase) * a.amp;
      else if (a.type === 'blink') a.obj.visible = Math.sin(clockTime * a.speed + a.phase) > -0.15;
      else if (a.type === 'pulseOpacity') a.mat.opacity = a.base + Math.sin(clockTime * a.speed) * a.amp;
      else if (a.type === 'riseRing') {
        const t = (clockTime * a.speed + a.phase) % 1;
        a.obj.position.y = a.minY + t * (a.maxY - a.minY);
        a.obj.scale.setScalar(0.85 + t * 0.75);
        a.obj.material.opacity = (1 - t) * 0.78;
      } else if (a.type === 'plume') {
        a.objs.forEach((sp, i) => {
          const t = (clockTime * a.speed + a.phase + i * 0.25) % 1;
          sp.position.y = 0.08 + t * 0.42;
          sp.scale.setScalar(0.55 + t * 0.85);
          sp.material.opacity = (1 - t) * 0.72;
        });
      } else if (a.type === 'elevatorPod') {
        a.obj.position.y = 0.26 + (Math.sin(clockTime * a.speed + a.phase) * 0.5 + 0.5) * 2.9;
      } else if (a.type === 'massPod') {
        const t = (clockTime * a.speed + a.phase) % 1;
        const ang = t * a.arcAngle;
        a.obj.position.set(Math.cos(ang) * a.radius, Math.sin(ang) * a.radius, 0);
      } else if (a.type === 'siphonRing') {
        const t = (clockTime * a.speed + a.phase) % 1;
        a.obj.position.y = a.startY + t * (a.endY - a.startY);
        a.obj.scale.setScalar(1.15 - t * 0.45);
        a.obj.material.opacity = Math.sin(t * Math.PI) * 0.85;
      } else if (a.type === 'shaderTime') {
        a.mat.uniforms.uTime.value = clockTime;
      }
    }

    for (const d of clickDrones) {
      d.userData.angle += dt * d.userData.speed;
      d.position.set(
        Math.cos(d.userData.angle) * d.userData.radius,
        d.userData.yOff + Math.sin(clockTime * 2 + d.userData.angle) * 0.25,
        Math.sin(d.userData.angle) * d.userData.radius
      );
      d.rotation.y += dt * 3;
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i]; sw.age += dt;
      const p = sw.age / sw.maxAge;
      if (p >= 1) { planetRoot.remove(sw.mesh); sw.mesh.geometry.dispose(); sw.mesh.material.dispose(); shockwaves.splice(i, 1); }
      else { const s = 1 + p * (sw.maxScale || 5.2); sw.mesh.scale.set(s, s, 1); sw.mesh.material.opacity = 1 - p; }
    }

    renderer.render(scene, camera);

    uiTimer += dt;
    if (uiTimer >= 0.12) {
      uiTimer = 0; updateHUD();
      document.querySelectorAll('#upgrade-list > button').forEach(card => {
        const u = UPGRADES.find(x => x.id === card.dataset.id); if (!u) return;
        const b = getBulk(u, buyMode); if (b.maxed) return;
        const ok = state.energy >= b.cost;
        card.classList.toggle('affordable', ok);
        card.classList.toggle('opacity-65', !ok);
        card.classList.toggle('cursor-pointer', ok);
        card.classList.toggle('cursor-not-allowed', !ok);
      });
    }
    saveTimer += dt;
    if (saveTimer >= 10) { saveTimer = 0; saveGame(); }
  }

  window.addEventListener('load', () => {
    loadGame(); renderUpgrades(); updateHUD(); requestAnimationFrame(animate);
  });
})();
