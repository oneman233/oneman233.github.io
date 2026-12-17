// =========================================================================
// 程序化 PBR 纹理生成（星球地表/高度/夜光/云层/月球陨石坑/光伏格栅）
// =========================================================================
window.DG = window.DG || {};

DG.textures = (() => {
  function hash2(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }
  function valueNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  }
  function fbm(x, y, octaves = 5) {
    let val = 0, amp = 0.5, freq = 1;
    for (let i = 0; i < octaves; i++) {
      val += amp * valueNoise(x * freq, y * freq);
      freq *= 2.02;
      amp *= 0.5;
    }
    return val;
  }

  function createPlanetMaps() {
    const w = 512, h = 256;
    const diffC = document.createElement('canvas'); diffC.width = w; diffC.height = h;
    const bumpC = document.createElement('canvas'); bumpC.width = w; bumpC.height = h;
    const emisC = document.createElement('canvas'); emisC.width = w; emisC.height = h;
    const dCtx = diffC.getContext('2d'), bCtx = bumpC.getContext('2d'), eCtx = emisC.getContext('2d');
    const dImg = dCtx.createImageData(w, h), bImg = bCtx.createImageData(w, h), eImg = eCtx.createImageData(w, h);

    for (let y = 0; y < h; y++) {
      const lat = (y / h - 0.5) * 2;
      const absLat = Math.abs(lat);
      for (let x = 0; x < w; x++) {
        const angle = (x / w) * Math.PI * 2;
        const nx = Math.cos(angle) * 2.1 + 4.5;
        const ny = Math.sin(angle) * 2.1 + 4.5;
        const nz = lat * 2.4 + 4.5;
        const n = fbm(nx + nz * 0.55, ny + nz * 0.45, 5);
        const detail = fbm(nx * 2.8, ny * 2.8 + nz, 3);
        const hVal = n * 0.8 + detail * 0.2;
        const idx = (y * w + x) * 4;
        let r, g, b, er = 0, eg = 0, eb = 0, bump = 0;

        if (absLat > 0.82 - n * 0.14) {
          r = 225; g = 238; b = 250; bump = 165;
        } else if (hVal < 0.49) {
          const depth = hVal / 0.49;
          r = 8 + depth * 22; g = 38 + depth * 78; b = 98 + depth * 98; bump = 55;
        } else if (hVal < 0.52) {
          r = 212; g = 194; b = 138; bump = 120;
        } else if (hVal < 0.67) {
          const t = (hVal - 0.52) / 0.15;
          r = 32 + t * 48 + absLat * 35; g = 114 + t * 28 - absLat * 18; b = 56 + t * 20;
          bump = 142 + t * 42;
          const city = hash2(Math.floor(x / 2), Math.floor(y / 2));
          if (city > 0.915 && absLat < 0.65) { er = 255; eg = 200; eb = 110; }
        } else if (hVal < 0.78) {
          r = 118; g = 104; b = 88; bump = 205;
        } else {
          r = 218; g = 224; b = 234; bump = 252;
        }
        dImg.data[idx] = r; dImg.data[idx + 1] = g; dImg.data[idx + 2] = b; dImg.data[idx + 3] = 255;
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bump; bImg.data[idx + 3] = 255;
        eImg.data[idx] = er; eImg.data[idx + 1] = eg; eImg.data[idx + 2] = eb; eImg.data[idx + 3] = 255;
      }
    }
    dCtx.putImageData(dImg, 0, 0); bCtx.putImageData(bImg, 0, 0); eCtx.putImageData(eImg, 0, 0);
    return {
      map: new THREE.CanvasTexture(diffC),
      bumpMap: new THREE.CanvasTexture(bumpC),
      emissiveMap: new THREE.CanvasTexture(emisC)
    };
  }

  function createCloudMap() {
    const w = 512, h = 256;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const angle = (x / w) * Math.PI * 2;
        const n = fbm(Math.cos(angle) * 2.5 + 10, Math.sin(angle) * 2.5 + (y / h) * 4, 4);
        const alpha = n > 0.52 ? Math.min(255, (n - 0.52) * 520) : 0;
        const idx = (y * w + x) * 4;
        img.data[idx] = 240; img.data[idx + 1] = 248; img.data[idx + 2] = 255; img.data[idx + 3] = alpha * 0.72;
      }
    }
    ctx.putImageData(img, 0, 0);
    return new THREE.CanvasTexture(c);
  }

  function createSolarPanelMap() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#075985';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 128; i += 16) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 128); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(128, i); ctx.stroke();
    }
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 124, 124);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function createMoonMap() {
    const w = 256, h = 128;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 65; i++) {
      const cx = hash2(i, 1) * w;
      const cy = hash2(i, 2) * h;
      const r = 3 + hash2(i, 3) * 14;
      const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
      grad.addColorStop(0, '#64748b');
      grad.addColorStop(0.75, '#475569');
      grad.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
    return new THREE.CanvasTexture(c);
  }

  function createBuildingWindowMap() {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 64, 128);
    for (let y = 4; y < 124; y += 8) {
      for (let x = 4; x < 60; x += 8) {
        if (hash2(x, y) > 0.35) {
          ctx.fillStyle = hash2(y, x) > 0.65 ? '#38bdf8' : '#fef08a';
          ctx.fillRect(x, y, 4, 4);
        }
      }
    }
    return new THREE.CanvasTexture(c);
  }

  return { createPlanetMaps, createCloudMap, createSolarPanelMap, createMoonMap, createBuildingWindowMap };
})();
