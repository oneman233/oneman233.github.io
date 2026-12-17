/**
 * game.js — 核心数值循环、人口活力机制、跨周目蓝图与存档管理
 */
(function () {
  'use strict';

  const SAVE_KEY = 'lumina_city_idle_3d_v2';
  const { BUILDINGS, CITY_RANKS, LEGACY_SKILLS, MILESTONES } = window.CITY_CONFIG;
  const ENGINE = window.CITY_ENGINE;

  function createDefaultState() {
    const buildings = {};
    BUILDINGS.forEach(b => { buildings[b.id] = 0; });
    buildings.cottage = 1;
    return {
      coins: 25,
      runGdp: 25,
      blueprints: 0,
      buildings,
      legacy: {},
      milestones: {},
      festCharge: 0,
      festLeft: 0,
      autoFest: false,
      mood: 'day',
      soundOn: true,
      buyMode: '1',
      catFilter: 'all',
      highestRankLv: 1,
      lastTick: Date.now(),
      stats: {
        clicks: 0,
        allTimeGdp: 25,
        airships: 0,
        festivals: 0,
        prestiges: 0,
        playSeconds: 0
      }
    };
  }

  let state = createDefaultState();
  let selectedLegacyId = 'l1';
  let confirmCallback = null;
  let airshipCooldown = 14;
  let activeAirships = [];
  let floatingTexts = [];

  // --- Web Audio ---
  let audioCtx = null;
  function playTone(freq, dur, type, vol, slide) {
    if (!state.soundOn) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (slide) osc.frequency.exponentialRampToValueAtTime(slide, now + dur);
      gain.gain.setValueAtTime(vol || 0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur);
    } catch (e) { /* ignore */ }
  }

  const NOTES = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
  function sfxTap() { playTone(NOTES[Math.floor(Math.random() * NOTES.length)], 0.09, 'sine', 0.055); }
  function sfxBuild() {
    playTone(440, 0.1, 'triangle', 0.07, 587.33);
    setTimeout(() => playTone(659.25, 0.13, 'sine', 0.06), 60);
  }
  function sfxSpecial() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => playTone(f, 0.22, 'triangle', 0.07), i * 65));
  }

  // --- Population & Economy Mechanics ---
  function hasLegacy(id) { return !!state.legacy[id]; }
  function totalBuildings(s) { return Object.values(s.buildings).reduce((a, b) => a + b, 0); }
  function distinctTypes(s) { return Object.values(s.buildings).filter(v => v > 0).length; }
  function getPopulation(s) {
    let p = 8;
    for (const b of BUILDINGS) p += (s.buildings[b.id] || 0) * b.pop;
    return p;
  }

  const statApi = { totalBuildings, distinctTypes, getPopulation };

  // 城市等级（随常住人口自动晋升并解锁税收乘区）
  function getCityRankInfo(pop) {
    let cur = CITY_RANKS[0];
    let next = CITY_RANKS[1] || null;
    for (let i = 0; i < CITY_RANKS.length; i++) {
      if (pop >= CITY_RANKS[i].minPop) {
        cur = CITY_RANKS[i];
        next = CITY_RANKS[i + 1] || null;
      }
    }
    return { cur, next };
  }

  // 城市宜居度 (100% ~ 160%)：四大类建筑均衡发展提升居民幸福感，放大人口红利！
  function getLivability(s) {
    const catOwned = { res: 0, com: 0, ind: 0, won: 0 };
    for (const b of BUILDINGS) {
      if ((s.buildings[b.id] || 0) > 0) catOwned[b.cat] += s.buildings[b.id];
    }
    const activeCats = Object.values(catOwned).filter(v => v > 0).length;
    const parkBonus = Math.min(20, ((s.buildings.park || 0) * 3 + (s.buildings.botanical || 0) * 6));
    const diversityBonus = Math.min(24, (activeCats - 1) * 8);
    const wonderBonus = Math.min(16, catOwned.won * 4);
    return Math.min(160, 100 + diversityBonus + parkBonus + wonderBonus);
  }

  // 人口红利加成：常住人口 × 宜居度 直接转化为全城税收乘区！
  function getPopulationDividend(s) {
    const pop = getPopulation(s);
    const livabilityFactor = getLivability(s) / 100;
    return Math.pow(pop, 0.62) * 0.04 * livabilityFactor; // e.g., 12pop -> +18%, 200pop -> +140%, 1000pop -> +420%
  }

  function formatNum(n) {
    if (!isFinite(n) || isNaN(n)) return '0';
    if (n < 1000) return n >= 100 ? Math.floor(n).toString() : (n % 1 === 0 ? n.toString() : n.toFixed(1));
    const u = ['K', 'M', 'B', 'T', 'Qa', 'Qi'];
    let i = -1, v = n;
    while (v >= 1000 && i < u.length - 1) { v /= 1000; i++; }
    return v.toFixed(v >= 100 ? 1 : 2) + u[i];
  }

  function getGlobalMult() {
    const pop = getPopulation(state);
    const { cur: rank } = getCityRankInfo(pop);
    let m = rank.mult * (1 + getPopulationDividend(state));
    m *= (1 + Object.keys(state.milestones).length * 0.08);
    const bpBonus = hasLegacy('l3') ? 0.45 : 0.15;
    m *= (1 + state.blueprints * bpBonus);
    if (hasLegacy('l7')) m *= 3;
    if (state.festLeft > 0) m *= hasLegacy('l4') ? 4 : 3;
    return m;
  }

  function getIncomePerSec() {
    let base = 0;
    for (const b of BUILDINGS) base += (state.buildings[b.id] || 0) * b.inc;
    return base * getGlobalMult();
  }

  function getClickPower() {
    const pop = getPopulation(state);
    return Math.max(2, (2 + pop * 0.12 + getIncomePerSec() * 0.08) * (state.festLeft > 0 ? 1.5 : 1));
  }

  function getBldgCost(b, offset) {
    const owned = (state.buildings[b.id] || 0) + (offset || 0);
    const disc = hasLegacy('l2') ? 0.85 : 1;
    return Math.floor(b.cost * Math.pow(1.15, owned) * disc);
  }

  function getBulkInfo(b, mode) {
    if (mode === '1') {
      const c = getBldgCost(b, 0);
      return { qty: 1, cost: c, canAfford: state.coins >= c };
    }
    if (mode === '5') {
      let c = 0;
      for (let i = 0; i < 5; i++) c += getBldgCost(b, i);
      return { qty: 5, cost: c, canAfford: state.coins >= c };
    }
    let qty = 0, c = 0;
    while (qty < 50) {
      const nxt = getBldgCost(b, qty);
      if (c + nxt > state.coins) break;
      c += nxt;
      qty++;
    }
    if (qty === 0) return { qty: 1, cost: getBldgCost(b, 0), canAfford: false };
    return { qty, cost: c, canAfford: true };
  }

  function getPendingBlueprints() {
    if (state.runGdp < 50000) return 0;
    return Math.max(1, Math.floor(Math.pow(state.runGdp / 50000, 0.52)));
  }

  function getNextBlueprintGdp() {
    const nxt = getPendingBlueprints() + 1;
    return Math.ceil(50000 * Math.pow(nxt, 1 / 0.52));
  }

  function isLegacyUnlocked(sk) { return sk.req.length === 0 || sk.req.every(id => hasLegacy(id)); }
  function canBuyLegacy(sk) { return !hasLegacy(sk.id) && isLegacyUnlocked(sk) && state.blueprints >= sk.cost; }

  function showToast(msg, color) {
    const stack = document.getElementById('toastStack');
    const el = document.createElement('div');
    el.className = 'toast';
    if (color) el.style.borderLeftColor = color;
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 3000);
  }

  function openConfirm(title, body, onOk) {
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmBody').textContent = body;
    confirmCallback = onOk;
    document.getElementById('confirmModal').classList.add('open');
  }

  function applyMoodUI(mood) {
    state.mood = mood === 'night' ? 'night' : 'day';
    const wrap = document.getElementById('stageWrap');
    wrap.classList.remove('mood-day', 'mood-night');
    wrap.classList.add('mood-' + state.mood);
    document.querySelectorAll('.mood-btn').forEach(b => b.classList.toggle('active', b.dataset.mood === state.mood));
    ENGINE.setMood(state.mood);
  }

  function checkCityRankPromotion() {
    const pop = getPopulation(state);
    const { cur } = getCityRankInfo(pop);
    if (cur.lv > (state.highestRankLv || 1)) {
      state.highestRankLv = cur.lv;
      sfxSpecial();
      ENGINE.spawnSparks(0x38bdf8, 26);
      showToast(`🎉 人口突破 ${formatNum(cur.minPop)}！城市晋升为「Lv.${cur.lv} ${cur.name}」(税收 x${cur.mult.toFixed(2)})`, '#38bdf8');
    }
  }

  // --- 2D Overlay ---
  const overlay = document.getElementById('overlayCanvas');
  const octx = overlay.getContext('2d');
  let ovW = 400, ovH = 400;

  function resizeStage() {
    const wrap = document.getElementById('stageWrap');
    const r = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ovW = Math.max(260, r.width);
    ovH = Math.max(260, r.height);
    overlay.width = Math.floor(ovW * dpr);
    overlay.height = Math.floor(ovH * dpr);
    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ENGINE.resize(ovW, ovH);
  }

  function addCoins(amt) {
    if (amt <= 0) return;
    state.coins += amt;
    state.runGdp += amt;
    state.stats.allTimeGdp += amt;
  }

  function collectAirship(x, y) {
    const reward = Math.max(35, getIncomePerSec() * 20 + getClickPower() * 12);
    addCoins(reward);
    state.stats.airships++;
    sfxSpecial();
    ENGINE.spawnSparks(0xfbbf24, 16);
    floatingTexts.push({ x, y, text: '🎈 +$' + formatNum(reward), color: '#fef08a', alpha: 1, vy: -1.4 });
    showToast('🎈 观光飞艇空投！获得 $' + formatNum(reward), '#fbbf24');
  }

  function drawOverlay(dt) {
    octx.clearRect(0, 0, ovW, ovH);

    for (let i = activeAirships.length - 1; i >= 0; i--) {
      const a = activeAirships[i];
      a.x += a.vx * dt;
      a.y += Math.sin(a.x * 0.03) * 0.35;

      if (hasLegacy('l6') && a.x > 40 && a.x < ovW - 40) {
        collectAirship(a.x, a.y);
        activeAirships.splice(i, 1);
        continue;
      }
      if (a.x < -50 || a.x > ovW + 50) { activeAirships.splice(i, 1); continue; }

      octx.save();
      octx.translate(a.x, a.y);
      octx.fillStyle = state.mood === 'night' ? '#fde047' : '#f59e0b';
      octx.shadowColor = '#f59e0b';
      octx.shadowBlur = state.mood === 'night' ? 16 : 6;
      octx.beginPath();
      octx.ellipse(0, 0, 22, 11, 0, 0, Math.PI * 2);
      octx.fill();
      octx.fillStyle = '#fef3c7';
      octx.fillRect(-7, 11, 14, 6);
      octx.restore();
    }

    octx.font = '700 15px Inter, sans-serif';
    octx.textAlign = 'center';
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y += ft.vy;
      ft.alpha -= dt * 1.1;
      if (ft.alpha <= 0) { floatingTexts.splice(i, 1); continue; }
      octx.globalAlpha = Math.max(0, ft.alpha);
      octx.fillStyle = ft.color;
      octx.fillText(ft.text, ft.x, ft.y);
      octx.globalAlpha = 1;
    }
  }

  // Pointer Orbit & Tap
  let dragging = false, dragMoved = false, dragX = 0, dragY = 0;
  overlay.addEventListener('pointerdown', (e) => {
    dragging = true;
    dragMoved = false;
    dragX = e.clientX;
    dragY = e.clientY;
    ENGINE.setDragging(true);
    overlay.setPointerCapture(e.pointerId);
  });
  overlay.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragX;
    const dy = e.clientY - dragY;
    if (Math.hypot(dx, dy) > 6) dragMoved = true;
    if (dragMoved) {
      ENGINE.orbitBy(dx, dy);
      dragX = e.clientX;
      dragY = e.clientY;
    }
  });
  overlay.addEventListener('pointerup', (e) => {
    const wasDrag = dragMoved;
    dragging = false;
    dragMoved = false;
    ENGINE.setDragging(false);
    if (wasDrag) return;

    const rect = overlay.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (let i = activeAirships.length - 1; i >= 0; i--) {
      const a = activeAirships[i];
      if (Math.hypot(x - a.x, y - a.y) <= 32) {
        collectAirship(a.x, a.y);
        activeAirships.splice(i, 1);
        return;
      }
    }

    const gain = getClickPower();
    addCoins(gain);
    state.stats.clicks++;
    if (state.festLeft <= 0) state.festCharge = Math.min(100, state.festCharge + 3.5);
    sfxTap();
    ENGINE.spawnSparks(0xfbbf24, 5);
    floatingTexts.push({ x, y: y - 10, text: '+$' + formatNum(gain), color: '#fef08a', alpha: 1, vy: -1.4 });
  });
  overlay.addEventListener('pointercancel', () => { dragging = false; dragMoved = false; ENGINE.setDragging(false); });
  overlay.addEventListener('wheel', (e) => {
    e.preventDefault();
    ENGINE.zoomBy(e.deltaY > 0 ? 1.3 : -1.3);
  }, { passive: false });

  // --- Core Actions ---
  function buyBuilding(id) {
    const b = BUILDINGS.find(x => x.id === id);
    if (!b) return;
    const info = getBulkInfo(b, state.buyMode);
    if (!info.canAfford) return;
    state.coins -= info.cost;
    state.buildings[id] = (state.buildings[id] || 0) + info.qty;
    sfxBuild();
    ENGINE.syncBuildings(state.buildings, BUILDINGS);
    ENGINE.syncPopulation(getPopulation(state));
    ENGINE.spawnSparks(0x34d399, 8);
    checkCityRankPromotion();
    renderAll();
  }

  function triggerFestival() {
    if (state.festCharge < 100 || state.festLeft > 0) return;
    state.festCharge = 0;
    state.festLeft = hasLegacy('l4') ? 30 : 15;
    state.stats.festivals++;
    sfxSpecial();
    ENGINE.spawnSparks(0xfbbf24, 22);
    showToast('🎆 城市庆典开幕！全城居民欢呼，税收大幅飙升！', '#fbbf24');
  }

  function buyLegacy(id) {
    const sk = LEGACY_SKILLS.find(s => s.id === id);
    if (!sk || !canBuyLegacy(sk)) return;
    state.blueprints -= sk.cost;
    state.legacy[sk.id] = true;
    sfxSpecial();
    showToast('📐 已永久解锁跨周目蓝图：' + sk.name, '#a78bfa');
    renderAll();
  }

  function performPrestige() {
    const gain = getPendingBlueprints();
    if (gain <= 0) return;
    openConfirm(
      '📐 迁都规划新城市？',
      `本次迁都将为你保留 +${gain} 枚城市蓝图。当前建筑与资金将重置，所有蓝图、跨周目天赋与里程碑加成永久保留！`,
      () => {
        state.blueprints += gain;
        state.stats.prestiges++;
        state.coins = hasLegacy('l1') ? 800 : 25;
        state.runGdp = state.coins;
        state.highestRankLv = 1;
        BUILDINGS.forEach(b => { state.buildings[b.id] = 0; });
        state.buildings.cottage = hasLegacy('l1') ? 3 : 1;
        state.festCharge = 0;
        state.festLeft = 0;
        sfxSpecial();
        ENGINE.syncBuildings(state.buildings, BUILDINGS);
        ENGINE.syncPopulation(getPopulation(state));
        saveGame();
        renderAll();
        showToast(`📐 迁都成功！获得 +${gain} 枚城市蓝图`, '#a78bfa');
      }
    );
  }

  function checkMilestones() {
    let changed = false;
    for (const m of MILESTONES) {
      if (!state.milestones[m.id] && m.check(state, statApi)) {
        state.milestones[m.id] = true;
        changed = true;
        sfxSpecial();
        showToast('🏆 解锁城市里程碑：' + m.name + ' (+8% 税收)', '#34d399');
      }
    }
    return changed;
  }

  // --- UI Render ---
  function renderBuildings() {
    const list = document.getElementById('bldgList');
    list.innerHTML = '';
    const mult = getGlobalMult();
    for (const b of BUILDINGS) {
      if (state.catFilter !== 'all' && b.cat !== state.catFilter) continue;
      const owned = state.buildings[b.id] || 0;
      const info = getBulkInfo(b, state.buyMode);
      const eachInc = b.inc * mult;

      const card = document.createElement('div');
      card.className = 'bldg-card' + (info.canAfford ? ' affordable' : '');
      card.innerHTML = `
        <div class="bldg-left">
          <div class="bldg-icon">${b.icon}</div>
          <div>
            <div class="bldg-name-row">
              <span class="bldg-name">${b.name}</span>
              <span class="bldg-count">已建 ${owned}</span>
            </div>
            <div class="bldg-meta">${b.desc}（+$${formatNum(eachInc)}/s · +${b.pop}人口）</div>
          </div>
        </div>
        <button class="bldg-buy-btn ${info.canAfford ? 'can-buy' : ''}" data-bldg="${b.id}" type="button" ${info.canAfford ? '' : 'disabled'}>
          <span class="bldg-buy-qty">建造 +${info.qty}</span>
          <span class="bldg-buy-cost">$${formatNum(info.cost)}</span>
        </button>
      `;
      list.appendChild(card);
    }
  }

  function renderLegacyTree() {
    const svg = document.getElementById('legacySvg');
    const wrap = document.getElementById('legacyNodes');
    let lines = '';
    for (const sk of LEGACY_SKILLS) {
      for (const reqId of sk.req) {
        const p = LEGACY_SKILLS.find(x => x.id === reqId);
        if (!p) continue;
        const both = hasLegacy(sk.id) && hasLegacy(p.id);
        lines += `<line x1="${p.x}" y1="${p.y}" x2="${sk.x}" y2="${sk.y}" stroke="${both ? '#c4b5fd' : 'rgba(148,163,184,0.3)'}" stroke-width="${both ? 3 : 2}" stroke-dasharray="${both ? '' : '5 4'}" />`;
      }
    }
    svg.innerHTML = lines;

    wrap.innerHTML = '';
    let anyCanBuy = false;
    for (const sk of LEGACY_SKILLS) {
      const owned = hasLegacy(sk.id);
      const unlocked = isLegacyUnlocked(sk);
      const canBuy = canBuyLegacy(sk);
      if (canBuy) anyCanBuy = true;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.legacy = sk.id;
      btn.className = 'legacy-node' +
        (owned ? ' owned' : (canBuy ? ' affordable' : (unlocked ? '' : ' locked'))) +
        (selectedLegacyId === sk.id ? ' selected' : '');
      btn.style.left = (sk.x / 500 * 100) + '%';
      btn.style.top = (sk.y / 290 * 100) + '%';
      btn.innerHTML = `${sk.icon}<span class="legacy-node-label">${sk.name}</span>`;
      wrap.appendChild(btn);
    }

    document.getElementById('legacyDot').style.display = (anyCanBuy || getPendingBlueprints() > 0) ? 'inline-block' : 'none';

    const cur = LEGACY_SKILLS.find(x => x.id === selectedLegacyId) || LEGACY_SKILLS[0];
    document.getElementById('legName').textContent = `${cur.icon} ${cur.name}`;
    document.getElementById('legDesc').textContent = cur.desc;
    document.getElementById('legReq').textContent = cur.req.length === 0
      ? '前置：无（起点天赋）'
      : '前置：' + cur.req.map(id => {
          const p = LEGACY_SKILLS.find(x => x.id === id);
          return (hasLegacy(id) ? '✅' : '🔒') + (p ? p.name : id);
        }).join('、');

    const buyBtn = document.getElementById('btnBuyLegacy');
    if (hasLegacy(cur.id)) {
      buyBtn.textContent = '✓ 已永久掌握';
      buyBtn.disabled = true;
    } else if (!isLegacyUnlocked(cur)) {
      buyBtn.textContent = `需前置 · ${cur.cost} 蓝图`;
      buyBtn.disabled = true;
    } else {
      buyBtn.textContent = `解锁 (${cur.cost} 蓝图)`;
      buyBtn.disabled = !canBuyLegacy(cur);
    }
  }

  function renderMilestones() {
    document.getElementById('achGrid').innerHTML = MILESTONES.map(m => {
      const ok = !!state.milestones[m.id];
      return `<div class="ach-card ${ok ? 'unlocked' : ''}">
        <div style="font-size:20px;">${m.icon}</div>
        <div>
          <div style="font-size:13px; font-weight:700;">${m.name} ${ok ? '✓' : ''}</div>
          <div style="font-size:11.5px; color:var(--text-2); margin-top:2px;">${m.desc}</div>
        </div>
      </div>`;
    }).join('');

    const crowd = ENGINE.getCrowdCounts();
    const rows = [
      ['累计点击征税', state.stats.clicks.toLocaleString()],
      ['历史总GDP', '$' + formatNum(state.stats.allTimeGdp)],
      ['实景渲染栋数', ENGINE.getRenderedCount() + ' / ' + ENGINE.getMaxPlots()],
      ['街头活跃行人', crowd.citizens + ' 人'],
      ['举办庆典', state.stats.festivals.toLocaleString()],
      ['迁都次数', state.stats.prestiges.toLocaleString()]
    ];
    document.getElementById('statsGrid').innerHTML = rows.map(r => `<div class="metric-card"><div class="k">${r[0]}</div><div class="v">${r[1]}</div></div>`).join('');
  }

  function renderHud() {
    const inc = getIncomePerSec();
    const pop = getPopulation(state);
    const mult = getGlobalMult();
    const totalB = totalBuildings(state);
    const { cur: rank, next: nextRank } = getCityRankInfo(pop);
    const livability = getLivability(state);
    const popDivPct = Math.round(getPopulationDividend(state) * 100);
    const crowd = ENGINE.getCrowdCounts();

    document.getElementById('hudCoins').textContent = '$' + formatNum(state.coins);
    document.getElementById('hudIncome').textContent = '$' + formatNum(inc) + ' /s';
    document.getElementById('hudPop').textContent = formatNum(pop);
    document.getElementById('hudBlueprints').textContent = formatNum(state.blueprints);

    document.getElementById('badgeLevel').textContent = `Lv.${rank.lv} ${rank.name}`;
    document.getElementById('badgeRendered').textContent = `实景建筑 ${ENGINE.getRenderedCount()} 栋`;
    const mb = document.getElementById('badgeMult');
    mb.textContent = `税收 x${mult.toFixed(2)}`;
    mb.classList.toggle('boost', state.festLeft > 0);

    // Population Vitality Bar
    document.getElementById('popRankLabel').textContent = `👥 人口红利 +${popDivPct}% · 宜居 ${livability}%`;
    document.getElementById('popCrowdInfo').textContent = `🚶 街头行人 ${crowd.citizens} · 🚗 车流 ${crowd.cars} · ⛵ 游船 ${crowd.boats}`;
    document.getElementById('popTierMult').textContent = `城市等级加成 x${rank.mult.toFixed(2)}`;

    if (nextRank) {
      const span = Math.max(1, nextRank.minPop - rank.minPop);
      const pct = Math.min(100, Math.max(0, ((pop - rank.minPop) / span) * 100));
      document.getElementById('popFill').style.width = pct + '%';
      document.getElementById('popNextLabel').textContent = `距「${nextRank.name} x${nextRank.mult.toFixed(2)}」还差 ${formatNum(nextRank.minPop - pop)} 人`;
    } else {
      document.getElementById('popFill').style.width = '100%';
      document.getElementById('popNextLabel').textContent = '✨ 已达最高城市等级';
    }

    document.getElementById('statClick').textContent = '+$' + formatNum(getClickPower());
    document.getElementById('statTotalBldgs').textContent = `${totalB} 栋`;
    document.getElementById('statKinds').textContent = `${distinctTypes(state)} / ${BUILDINGS.length} 种`;
    document.getElementById('statLegacyCount').textContent = `${Object.keys(state.legacy).length} / ${LEGACY_SKILLS.length}`;

    const fBtn = document.getElementById('btnFestival');
    const fFill = document.getElementById('festFill');
    const fStat = document.getElementById('festStatus');
    const autoBtn = document.getElementById('btnAutoFest');
    autoBtn.style.display = hasLegacy('l6') ? 'inline-flex' : 'none';
    autoBtn.textContent = state.autoFest ? '自动庆典: 开' : '自动庆典: 关';

    if (state.festLeft > 0) {
      const maxD = hasLegacy('l4') ? 30 : 15;
      fFill.style.width = Math.max(0, (state.festLeft / maxD) * 100) + '%';
      fStat.textContent = `狂欢中 ${state.festLeft.toFixed(1)}s`;
      fBtn.textContent = `🎆 城市庆典进行中 (x${hasLegacy('l4') ? 4 : 3})`;
      fBtn.disabled = true;
    } else {
      fFill.style.width = state.festCharge + '%';
      fStat.textContent = Math.floor(state.festCharge) + '%';
      fBtn.textContent = state.festCharge >= 100 ? '🎆 立即开启全城庆典！' : `筹备中 (${Math.floor(state.festCharge)}%)`;
      fBtn.disabled = state.festCharge < 100;
    }

    const pending = getPendingBlueprints();
    document.getElementById('pOwned').textContent = formatNum(state.blueprints);
    document.getElementById('pPending').textContent = '+' + formatNum(pending);
    document.getElementById('pNext').textContent = '$' + formatNum(getNextBlueprintGdp());
    document.getElementById('pCountBadge').textContent = `第 ${state.stats.prestiges + 1} 座城市`;

    const pBtn = document.getElementById('btnPrestige');
    if (pending > 0) {
      pBtn.textContent = `📐 迁都规划新城市（获得 +${formatNum(pending)} 蓝图）`;
      pBtn.disabled = false;
    } else {
      pBtn.textContent = `需要本轮累计 $50.0K GDP（当前 $${formatNum(state.runGdp)}）`;
      pBtn.disabled = true;
    }
  }

  function renderAll() {
    renderHud();
    renderBuildings();
    renderLegacyTree();
    renderMilestones();
  }

  // --- Save / Load ---
  function saveGame() {
    try {
      state.lastTick = Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) { /* ignore */ }
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      state = Object.assign(def, parsed);
      state.buildings = Object.assign(def.buildings, parsed.buildings || {});
      state.stats = Object.assign(def.stats, parsed.stats || {});
      state.legacy = parsed.legacy || {};
      state.milestones = parsed.milestones || {};
      if (state.mood !== 'day' && state.mood !== 'night') state.mood = 'day';
      state.highestRankLv = Math.max(state.highestRankLv || 1, getCityRankInfo(getPopulation(state)).cur.lv);

      const now = Date.now();
      const elapsed = Math.min(86400, Math.max(0, (now - (state.lastTick || now)) / 1000));
      if (elapsed > 10) {
        const eff = hasLegacy('l5') ? 1.0 : 0.5;
        const gain = getIncomePerSec() * elapsed * eff;
        if (gain > 1) {
          addCoins(gain);
          setTimeout(() => showToast(`🌙 离线期间市政入账 $${formatNum(gain)}（效率 ${Math.round(eff * 100)}%）`, '#38bdf8'), 350);
        }
      }
      state.lastTick = now;
    } catch (e) {
      state = createDefaultState();
    }
  }

  // --- Events ---
  document.getElementById('bldgList').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-bldg]');
    if (btn && !btn.disabled) buyBuilding(btn.dataset.bldg);
  });

  document.getElementById('legacyNodes').addEventListener('click', (e) => {
    const node = e.target.closest('button[data-legacy]');
    if (!node) return;
    const id = node.dataset.legacy;
    if (selectedLegacyId === id && canBuyLegacy(LEGACY_SKILLS.find(s => s.id === id))) buyLegacy(id);
    else { selectedLegacyId = id; renderLegacyTree(); }
  });

  document.getElementById('btnBuyLegacy').addEventListener('click', () => buyLegacy(selectedLegacyId));
  document.getElementById('btnPrestige').addEventListener('click', performPrestige);
  document.getElementById('btnFestival').addEventListener('click', triggerFestival);
  document.getElementById('btnAutoFest').addEventListener('click', () => { state.autoFest = !state.autoFest; renderHud(); });

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    });
  });

  document.querySelectorAll('.cat-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      state.catFilter = btn.dataset.cat;
      document.querySelectorAll('.cat-pill').forEach(b => b.classList.toggle('active', b === btn));
      renderBuildings();
    });
  });

  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.buyMode = btn.dataset.buy;
      document.querySelectorAll('.mode-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderBuildings();
    });
  });

  document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', () => applyMoodUI(btn.dataset.mood));
  });

  document.getElementById('btnCamIn').addEventListener('click', () => ENGINE.zoomBy(-2.5));
  document.getElementById('btnCamOut').addEventListener('click', () => ENGINE.zoomBy(2.5));
  document.getElementById('btnCamReset').addEventListener('click', () => ENGINE.resetCamera());

  document.getElementById('btnSound').addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    document.getElementById('btnSound').textContent = state.soundOn ? '🔊 音效: 开' : '🔇 音效: 关';
    if (state.soundOn) sfxTap();
  });

  // Save Modal
  const saveModal = document.getElementById('saveModal');
  const saveTa = document.getElementById('saveTextarea');
  document.getElementById('btnSaveModal').addEventListener('click', () => { saveGame(); saveTa.value = ''; saveModal.classList.add('open'); });
  document.getElementById('btnCloseSave').addEventListener('click', () => saveModal.classList.remove('open'));
  document.getElementById('btnExportSave').addEventListener('click', () => {
    saveGame();
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    saveTa.value = code;
    saveTa.select();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).catch(() => document.execCommand('copy'));
      } else {
        document.execCommand('copy');
      }
    } catch (e) { /* ignore */ }
    showToast('📋 存档码已复制', '#38bdf8');
  });
  document.getElementById('btnImportSave').addEventListener('click', () => {
    const val = saveTa.value.trim();
    if (!val) { showToast('请先粘贴存档码', '#fb7185'); return; }
    try {
      const d = JSON.parse(decodeURIComponent(escape(atob(val))));
      if (!d || typeof d.coins !== 'number') throw new Error('invalid');
      state = Object.assign(createDefaultState(), d);
      saveGame();
      saveModal.classList.remove('open');
      ENGINE.syncBuildings(state.buildings, BUILDINGS);
      ENGINE.syncPopulation(getPopulation(state));
      applyMoodUI(state.mood);
      renderAll();
      showToast('✅ 存档导入成功！', '#34d399');
    } catch (e) {
      showToast('❌ 存档码无效', '#fb7185');
    }
  });
  document.getElementById('btnHardReset').addEventListener('click', () => {
    saveModal.classList.remove('open');
    openConfirm('清空城市存档？', '这将永久删除所有建筑、蓝图与统计记录，无法撤销。', () => {
      state = createDefaultState();
      saveGame();
      ENGINE.syncBuildings(state.buildings, BUILDINGS);
      ENGINE.syncPopulation(getPopulation(state));
      applyMoodUI(state.mood);
      renderAll();
      showToast('已重置城市存档', '#fb7185');
    });
  });

  const confirmModal = document.getElementById('confirmModal');
  document.getElementById('btnConfirmCancel').addEventListener('click', () => { confirmModal.classList.remove('open'); confirmCallback = null; });
  document.getElementById('btnConfirmOk').addEventListener('click', () => {
    confirmModal.classList.remove('open');
    const cb = confirmCallback; confirmCallback = null;
    if (cb) cb();
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.target.matches('textarea, input')) {
      e.preventDefault();
      triggerFestival();
    }
  });

  // --- Loop ---
  let lastFrame = performance.now();
  let animTime = 0, uiAccum = 0, saveAccum = 0;

  function loop(now) {
    const dt = Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now;
    animTime += dt;

    const inc = getIncomePerSec();
    if (inc > 0) addCoins(inc * dt);
    state.stats.playSeconds += dt;

    // 人口越多，城市庆典充能越快！
    if (state.festLeft > 0) {
      state.festLeft = Math.max(0, state.festLeft - dt);
    } else {
      const pop = getPopulation(state);
      const popChargeSpeed = 1.6 + Math.min(4.0, Math.log10(Math.max(10, pop)) * 1.1);
      state.festCharge = Math.min(100, state.festCharge + popChargeSpeed * dt);
      if (state.festCharge >= 100 && hasLegacy('l6') && state.autoFest) triggerFestival();
    }

    airshipCooldown -= dt;
    if (airshipCooldown <= 0) {
      const fromLeft = Math.random() < 0.5;
      activeAirships.push({
        x: fromLeft ? -30 : ovW + 30,
        y: 58 + Math.random() * (ovH * 0.32),
        vx: (fromLeft ? 1 : -1) * (58 + Math.random() * 28)
      });
      airshipCooldown = 18 + Math.random() * 14;
    }

    ENGINE.update(dt, animTime, state.festLeft > 0);
    drawOverlay(dt);

    uiAccum += dt;
    if (uiAccum >= 0.25) {
      uiAccum = 0;
      const mChg = checkMilestones();
      renderHud();
      renderBuildings();
      renderLegacyTree();
      if (mChg || document.getElementById('tab-milestones').classList.contains('active')) renderMilestones();
    }

    saveAccum += dt;
    if (saveAccum >= 5) { saveAccum = 0; saveGame(); }

    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resizeStage);
  window.addEventListener('beforeunload', saveGame);

  window.onload = function () {
    loadGame();
    document.getElementById('btnSound').textContent = state.soundOn ? '🔊 音效: 开' : '🔇 音效: 关';
    ENGINE.init(document.getElementById('threeContainer'), state.mood);
    applyMoodUI(state.mood);
    resizeStage();
    ENGINE.syncBuildings(state.buildings, BUILDINGS);
    ENGINE.syncPopulation(getPopulation(state));
    renderAll();
    lastFrame = performance.now();
    requestAnimationFrame(loop);
  };
})();
