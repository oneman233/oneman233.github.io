/**
 * models.js — 3D 建筑建模注册表 (GPU Instancing 声明式配方)
 * =========================================================================
 * 所有静态部件都会被 city-engine.js 自动合批为 GPU InstancedMesh，
 * 因此即使你造出 300+ 栋房子，全城静态建筑也只消耗约 10 次 Draw Call！
 *
 * 【如何添加新的 3D 建筑建模？】
 * 1. 在 js/buildings-config.js 的 BUILDINGS 里添加建筑数据（如 id: 'pagoda'）
 * 2. 在下方调用 registerModel('pagoda', { parts: [...], createAnimated: (THREE) => ... })
 *
 * 可用几何体 (geo):
 *   'box'    — 单位立方体 (1x1x1)
 *   'cyl'    — 单位圆柱体 (r=0.5, h=1)
 *   'cone'   — 单位圆锥体 (r=0.5, h=1)
 *   'pyr'    — 四棱锥屋顶 (r=0.707, h=1, 已旋转45°对齐正方)
 *   'sphere' — 单位球体   (r=0.5)
 *   'dome'   — 半球穹顶   (r=0.5)
 *   'octa'   — 八面体宝石 (r=0.5)
 *   'torus'  — 圆环       (r=0.5)
 *
 * 可用材质角色 (role):
 *   'solid'  — 常规建筑墙体/屋顶/植被（白天明亮，夜晚受月光微照）
 *   'window' — 建筑窗户（白天呈清透浅蓝反光，夜晚自动亮起温暖灯光！）
 *   'neon'   — 霓虹灯带/招牌（白天低饱和金属色，夜晚高亮度炫彩发光！）
 *   'glass'  — 半透明玻璃穹顶/幕墙
 *   'metal'  — 高光金属（金色尖顶、光伏板、望远镜、钢架）
 */
window.CITY_MODELS = (function () {
  'use strict';

  const registry = {};

  function registerModel(id, def) {
    registry[id] = def;
  }

  // 通用辅助：快速生成部件描述
  function p(geo, pos, scale, color, role, rot) {
    return {
      geo: geo,
      pos: pos,
      scale: scale,
      color: color,
      role: role || 'solid',
      rot: rot || [0, 0, 0]
    };
  }

  // 通用辅助：在建筑旁点缀一棵迷你树
  function treeParts(x, z, isSakura, s) {
    const k = s || 1;
    if (isSakura) {
      return [
        p('cyl',    [x, 0.14 * k, z], [0.1 * k, 0.28 * k, 0.1 * k], 0x78350f),
        p('sphere', [x, 0.38 * k, z], [0.42 * k, 0.38 * k, 0.42 * k], 0xf9a8d4)
      ];
    }
    return [
      p('cyl',  [x, 0.14 * k, z], [0.1 * k, 0.28 * k, 0.1 * k], 0x78350f),
      p('cone', [x, 0.36 * k, z], [0.42 * k, 0.42 * k, 0.42 * k], 0x15803d),
      p('cone', [x, 0.56 * k, z], [0.3 * k,  0.34 * k, 0.3 * k],  0x22c55e)
    ];
  }

  // 1. 红瓦木屋
  registerModel('cottage', {
    parts: [
      p('box', [0, 0.03, 0], [1.46, 0.06, 1.46], 0x64748b),
      p('box', [0, 0.35, 0], [0.86, 0.58, 0.78], 0xfef3c7),
      p('pyr', [0, 0.87, 0], [1.02, 0.46, 0.94], 0xdc2626),
      p('box', [0.24, 0.92, -0.15], [0.14, 0.32, 0.14], 0x9a3412),
      p('box', [-0.16, 0.36, 0], [0.24, 0.2, 0.81], 0xfde68a, 'window'),
      p('box', [0.18, 0.21, 0.39], [0.18, 0.3, 0.04], 0x78350f),
      ...treeParts(-0.5, 0.44, false, 0.75)
    ]
  });

  // 2. 樱花公园
  registerModel('park', {
    parts: [
      p('box',  [0, 0.05, 0], [1.42, 0.1, 1.42], 0x22c55e),
      p('cyl',  [0, 0.14, 0], [0.68, 0.12, 0.68], 0xe2e8f0),
      p('cyl',  [0, 0.19, 0], [0.54, 0.05, 0.54], 0x38bdf8, 'neon'),
      p('cone', [0, 0.33, 0], [0.16, 0.28, 0.16], 0xbae6fd, 'glass'),
      ...treeParts(-0.46, -0.45, true, 0.95),
      ...treeParts(0.46,  -0.42, false, 0.9),
      ...treeParts(-0.44,  0.46, false, 0.9),
      ...treeParts(0.46,   0.44, true, 0.95)
    ]
  });

  // 3. 欧式联排
  registerModel('townhouse', {
    parts: [
      p('box', [0, 0.03, 0], [1.46, 0.06, 1.46], 0x64748b),
      p('box', [-0.44, 0.45, 0], [0.4, 0.78, 0.82], 0xfda4af),
      p('box', [-0.44, 0.91, 0], [0.43, 0.14, 0.86], 0x334155),
      p('box', [-0.44, 0.48, 0], [0.22, 0.42, 0.85], 0xfde68a, 'window'),
      p('box', [0, 0.54, 0], [0.4, 0.96, 0.82], 0x93c5fd),
      p('box', [0, 1.09, 0], [0.43, 0.14, 0.86], 0x334155),
      p('box', [0, 0.58, 0], [0.22, 0.5, 0.85], 0xfde68a, 'window'),
      p('box', [0.44, 0.45, 0], [0.4, 0.78, 0.82], 0xfde047),
      p('box', [0.44, 0.91, 0], [0.43, 0.14, 0.86], 0x334155),
      p('box', [0.44, 0.48, 0], [0.22, 0.42, 0.85], 0xfde68a, 'window')
    ]
  });

  // 4. 泳池别墅
  registerModel('villa', {
    parts: [
      p('box',  [0, 0.04, 0], [1.44, 0.08, 1.44], 0x4ade80),
      p('box',  [-0.14, 0.36, -0.26], [0.92, 0.56, 0.56], 0xf8fafc),
      p('box',  [-0.37, 0.26, 0.26],  [0.46, 0.36, 0.62], 0xe2e8f0),
      p('box',  [-0.14, 0.36, -0.26], [0.76, 0.3, 0.59], 0x7dd3fc, 'window'),
      p('box',  [0.28, 0.1, 0.28],    [0.56, 0.05, 0.48], 0x38bdf8, 'neon'),
      p('cone', [0.44, 0.34, -0.14],  [0.34, 0.1, 0.34], 0xf97316)
    ]
  });

  // 5. 花园公寓
  registerModel('apartment', {
    parts: [
      p('box', [0, 0.03, 0], [1.46, 0.06, 1.46], 0x64748b),
      p('box', [0, 0.88, 0], [0.96, 1.65, 0.92], 0xe2e8f0),
      p('box', [0, 1.74, 0], [1.02, 0.1, 0.98], 0x334155),
      p('box', [0, 0.34, 0], [0.99, 0.15, 0.72], 0xfde68a, 'window'),
      p('box', [0, 0.70, 0], [0.99, 0.15, 0.72], 0x7dd3fc, 'window'),
      p('box', [0, 1.06, 0], [0.99, 0.15, 0.72], 0xfde68a, 'window'),
      p('box', [0, 1.42, 0], [0.99, 0.15, 0.72], 0x7dd3fc, 'window'),
      p('sphere', [0, 1.96, 0], [0.36, 0.3, 0.36], 0xf9a8d4)
    ]
  });

  // 6. 水晶植物园
  registerModel('botanical', {
    parts: [
      p('box',  [0, 0.03, 0], [1.46, 0.06, 1.46], 0x64748b),
      p('cyl',  [0, 0.14, 0], [1.28, 0.18, 1.28], 0xe2e8f0),
      p('dome', [0, 0.22, 0], [1.18, 1.18, 1.18], 0xa7f3d0, 'glass'),
      p('cone', [0, 0.44, 0], [0.44, 0.56, 0.44], 0x16a34a),
      p('cone', [0.22, 0.36, 0.16], [0.3, 0.38, 0.3], 0x22c55e)
    ]
  });

  // 7. 街角咖啡馆
  registerModel('bakery', {
    parts: [
      p('box', [0, 0.03, 0], [1.46, 0.06, 1.46], 0x64748b),
      p('box', [0, 0.39, 0], [0.94, 0.66, 0.82], 0xfde68a),
      p('box', [0, 0.76, 0], [0.98, 0.12, 0.86], 0x78350f),
      p('box', [0, 0.44, 0.52], [0.86, 0.08, 0.34], 0xef4444, 'solid', [0.28, 0, 0]),
      p('box', [0, 0.26, 0.42], [0.7, 0.26, 0.04], 0xfef08a, 'window'),
      p('cyl', [0, 0.92, 0], [0.24, 0.2, 0.24], 0xf8fafc)
    ]
  });

  // 8. 星光市集
  registerModel('market', {
    parts: [
      p('box', [0, 0.03, 0], [1.46, 0.06, 1.46], 0x64748b),
      p('box', [0, 0.22, 0], [1.18, 0.32, 0.64], 0x92400e),
      p('pyr', [-0.3, 0.56, 0], [0.64, 0.42, 0.64], 0xf59e0b),
      p('pyr', [0.3,  0.56, 0], [0.64, 0.42, 0.64], 0x14b8a6),
      p('box', [0, 0.4, 0], [1.08, 0.06, 0.54], 0xfef08a, 'neon')
    ]
  });

  // 9. 海景大酒店
  registerModel('hotel', {
    parts: [
      p('box', [0, 0.03, 0], [1.46, 0.06, 1.46], 0x64748b),
      p('box', [0, 0.27, 0], [1.18, 0.42, 1.04], 0xf8fafc),
      p('box', [0, 1.10, 0], [0.92, 1.25, 0.82], 0xfef3c7),
      p('box', [0, 1.96, 0], [0.68, 0.48, 0.62], 0xfde68a),
      p('box', [0, 2.22, 0], [0.72, 0.08, 0.66], 0xfbbf24, 'neon'),
      p('box', [0, 0.72, 0], [0.95, 0.14, 0.62], 0xfef08a, 'window'),
      p('box', [0, 1.12, 0], [0.95, 0.14, 0.62], 0xfef08a, 'window'),
      p('box', [0, 1.52, 0], [0.95, 0.14, 0.62], 0xfef08a, 'window')
    ]
  });

  // 10. 霓虹购物中心
  registerModel('mall', {
    parts: [
      p('box',  [0, 0.03, 0], [1.46, 0.06, 1.46], 0x475569),
      p('box',  [0, 0.42, 0], [1.26, 0.72, 1.08], 0x1e293b),
      p('dome', [0, 0.76, 0], [0.92, 0.72, 0.92], 0x38bdf8, 'glass'),
      p('box',  [0, 0.78, 0], [1.3, 0.08, 1.12],  0xf472b6, 'neon'),
      p('box',  [0, 0.36, 0], [1.28, 0.24, 0.74], 0x7dd3fc, 'window')
    ]
  });

  // 11. 海岸摩天轮（底座静态合批 + 旋转轮盘动态组件）
  registerModel('ferris', {
    parts: [
      p('box', [0, 0.03, 0], [1.46, 0.06, 1.46], 0x64748b),
      p('cyl', [-0.24, 0.54,  0.16], [0.09, 1.05, 0.09], 0xe2e8f0, 'metal', [0, 0, -0.22]),
      p('cyl', [ 0.24, 0.54,  0.16], [0.09, 1.05, 0.09], 0xe2e8f0, 'metal', [0, 0,  0.22]),
      p('cyl', [-0.24, 0.54, -0.16], [0.09, 1.05, 0.09], 0xe2e8f0, 'metal', [0, 0, -0.22]),
      p('cyl', [ 0.24, 0.54, -0.16], [0.09, 1.05, 0.09], 0xe2e8f0, 'metal', [0, 0,  0.22])
    ],
    createAnimated: function (THREE, registerGlowMat) {
      const wheel = new THREE.Group();
      wheel.position.set(0, 1.08, 0);
      const rimMat = registerGlowMat(0xf472b6, 'neon');
      const innerMat = registerGlowMat(0x38bdf8, 'neon');
      wheel.add(
        new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.034, 8, 28), rimMat),
        new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 8, 20), innerMat)
      );
      const podCols = [0x38bdf8, 0xfbbf24, 0x34d399, 0xf472b6, 0xa78bfa, 0xfb7185, 0xfde047, 0x60a5fa];
      const podGeo = new THREE.BoxGeometry(0.13, 0.13, 0.15);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const pod = new THREE.Mesh(podGeo, registerGlowMat(podCols[i], 'neon'));
        pod.position.set(Math.cos(a) * 0.66, Math.sin(a) * 0.66, 0);
        wheel.add(pod);
      }
      return { obj: wheel, axis: 'z', speed: 0.65 };
    }
  });

  // 12. 璀璨竞技场
  registerModel('stadium', {
    parts: [
      p('box',   [0, 0.03, 0], [1.48, 0.06, 1.48], 0x475569),
      p('cyl',   [0, 0.26, 0], [1.34, 0.42, 1.34], 0xe2e8f0),
      p('cyl',   [0, 0.48, 0], [1.1,  0.04, 1.1],  0x16a34a),
      p('torus', [0, 0.48, 0], [1.34, 1.34, 0.26], 0x38bdf8, 'metal', [Math.PI / 2, 0, 0]),
      p('cyl',   [ 0.52, 0.56,  0.52], [0.06, 0.85, 0.06], 0x94a3b8, 'metal'),
      p('cyl',   [-0.52, 0.56,  0.52], [0.06, 0.85, 0.06], 0x94a3b8, 'metal'),
      p('cyl',   [ 0.52, 0.56, -0.52], [0.06, 0.85, 0.06], 0x94a3b8, 'metal'),
      p('cyl',   [-0.52, 0.56, -0.52], [0.06, 0.85, 0.06], 0x94a3b8, 'metal'),
      p('box',   [ 0.52, 0.98,  0.52], [0.14, 0.08, 0.14], 0xfef08a, 'neon'),
      p('box',   [-0.52, 0.98,  0.52], [0.14, 0.08, 0.14], 0xfef08a, 'neon'),
      p('box',   [ 0.52, 0.98, -0.52], [0.14, 0.08, 0.14], 0xfef08a, 'neon'),
      p('box',   [-0.52, 0.98, -0.52], [0.14, 0.08, 0.14], 0xfef08a, 'neon')
    ]
  });

  // 13. 生态风车（塔身合批 + 旋转三叶片）
  registerModel('windmill', {
    parts: [
      p('box', [0, 0.04, 0], [1.42, 0.08, 1.42], 0x4ade80),
      p('cyl', [0, 0.72, 0], [0.22, 1.34, 0.22], 0xf8fafc)
    ],
    createAnimated: function (THREE) {
      const hub = new THREE.Group();
      hub.position.set(0, 1.36, 0.12);
      const mat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
      hub.add(new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), mat));
      const bGeo = new THREE.BoxGeometry(0.07, 0.56, 0.02);
      for (let i = 0; i < 3; i++) {
        const w = new THREE.Group();
        w.rotation.z = (i / 3) * Math.PI * 2;
        const b = new THREE.Mesh(bGeo, mat);
        b.position.y = 0.28;
        w.add(b);
        hub.add(w);
      }
      return { obj: hub, axis: 'z', speed: -2.2 };
    }
  });

  // 14. 光伏阵列
  registerModel('solar', {
    parts: [
      p('box', [0, 0.03, 0], [1.46, 0.06, 1.46], 0x64748b),
      p('box', [0, 0.22, -0.42], [1.16, 0.04, 0.3], 0x1d4ed8, 'metal', [0.42, 0, 0]),
      p('box', [0, 0.22,  0.00], [1.16, 0.04, 0.3], 0x2563eb, 'metal', [0.42, 0, 0]),
      p('box', [0, 0.22,  0.42], [1.16, 0.04, 0.3], 0x1d4ed8, 'metal', [0.42, 0, 0]),
      p('box', [0.46, 0.16, -0.52], [0.24, 0.22, 0.22], 0x94a3b8)
    ]
  });

  // 15. 玻璃轨交站
  registerModel('station', {
    parts: [
      p('box',  [0, 0.03, 0], [1.46, 0.06, 1.46], 0x475569),
      p('box',  [0, 0.3, 0],  [1.26, 0.48, 0.76], 0xcbd5e1),
      p('dome', [0, 0.52, 0], [1.22, 0.72, 0.74], 0x7dd3fc, 'glass'),
      p('box',  [0, 0.24, 0.52], [1.46, 0.06, 0.26], 0x334155),
      p('box',  [0, 0.54, 0.38], [1.18, 0.06, 0.04], 0x38bdf8, 'neon')
    ]
  });

  // 16. 海港灯塔（塔身合批 + 夜间发光旋转光束）
  registerModel('harbor', {
    parts: [
      p('box',  [0, 0.03, 0], [1.46, 0.06, 1.46], 0x64748b),
      p('cyl',  [0, 0.30, 0], [0.62, 0.48, 0.62], 0xf8fafc),
      p('cyl',  [0, 0.76, 0], [0.48, 0.45, 0.48], 0xef4444),
      p('cyl',  [0, 1.18, 0], [0.38, 0.38, 0.38], 0xf8fafc),
      p('cyl',  [0, 1.48, 0], [0.34, 0.22, 0.34], 0xfef08a, 'neon'),
      p('cone', [0, 1.71, 0], [0.44, 0.24, 0.44], 0xdc2626)
    ],
    createAnimated: function (THREE, registerGlowMat) {
      const pivot = new THREE.Group();
      pivot.position.y = 1.48;
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xfef08a, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false
      });
      const beam = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.9, 10, 1, true), beamMat);
      beam.rotation.z = Math.PI / 2;
      beam.position.x = 0.95;
      pivot.add(beam);
      return { obj: pivot, axis: 'y', speed: 1.45, nightOnlyMat: beamMat };
    }
  });

  // 17. 量子算力中心
  registerModel('datacenter', {
    parts: [
      p('box', [0, 0.03, 0], [1.46, 0.06, 1.46], 0x334155),
      p('box', [-0.42, 0.63, 0], [0.32, 1.15, 0.96], 0x0f172a, 'metal'),
      p('box', [ 0.00, 0.63, 0], [0.32, 1.15, 0.96], 0x0f172a, 'metal'),
      p('box', [ 0.42, 0.63, 0], [0.32, 1.15, 0.96], 0x0f172a, 'metal'),
      p('box', [-0.42, 0.95, 0], [0.34, 0.08, 0.98], 0x38bdf8, 'neon'),
      p('box', [ 0.00, 0.72, 0], [0.34, 0.08, 0.98], 0x22d3ee, 'neon'),
      p('box', [ 0.42, 0.50, 0], [0.34, 0.08, 0.98], 0x818cf8, 'neon')
    ]
  });

  // 18. 黄金大钟楼
  registerModel('clocktower', {
    parts: [
      p('box', [0, 0.03, 0], [1.46, 0.06, 1.46], 0x64748b),
      p('box', [0, 0.93, 0], [0.56, 1.75, 0.56], 0xd6d3d1),
      p('box', [0, 1.85, 0], [0.64, 0.44, 0.64], 0xa8a29e),
      p('box', [0, 1.85, 0], [0.67, 0.28, 0.44], 0xfef08a, 'window'),
      p('box', [0, 1.85, 0], [0.44, 0.28, 0.67], 0xfef08a, 'window'),
      p('pyr', [0, 2.40, 0], [0.6,  0.68, 0.6],  0x0f766e, 'metal')
    ]
  });

  // 19. 艺术博物馆
  registerModel('museum', {
    parts: [
      p('box',  [0, 0.12, 0], [1.34, 0.16, 1.12], 0xe2e8f0),
      p('box',  [0, 0.50, 0], [1.14, 0.56, 0.92], 0xf8fafc),
      p('dome', [0, 0.78, 0], [0.84, 0.84, 0.84], 0xfbbf24, 'metal'),
      p('cyl',  [-0.44, 0.48, 0.48], [0.08, 0.54, 0.08], 0xf1f5f9),
      p('cyl',  [-0.22, 0.48, 0.48], [0.08, 0.54, 0.08], 0xf1f5f9),
      p('cyl',  [ 0.00, 0.48, 0.48], [0.08, 0.54, 0.08], 0xf1f5f9),
      p('cyl',  [ 0.22, 0.48, 0.48], [0.08, 0.54, 0.08], 0xf1f5f9),
      p('cyl',  [ 0.44, 0.48, 0.48], [0.08, 0.54, 0.08], 0xf1f5f9)
    ]
  });

  // 20. 星辰天文台（底座合批 + 旋转银穹顶望远镜）
  registerModel('observatory', {
    parts: [
      p('box', [0, 0.03, 0], [1.46, 0.06, 1.46], 0x64748b),
      p('cyl', [0, 0.42, 0], [1.18, 0.72, 1.18], 0xf1f5f9)
    ],
    createAnimated: function (THREE) {
      const grp = new THREE.Group();
      grp.position.y = 0.78;
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.56, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.7 })
      );
      const scope = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.11, 0.62, 10),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.85 })
      );
      scope.position.set(0.28, 0.38, 0);
      scope.rotation.z = -0.68;
      grp.add(dome, scope);
      return { obj: grp, axis: 'y', speed: 0.42 };
    }
  });

  // 21. 云端摩天楼
  registerModel('skyscraper', {
    parts: [
      p('box', [0, 0.03, 0], [1.46, 0.06, 1.46], 0x334155),
      p('box', [0, 0.74, 0], [0.96, 1.35, 0.96], 0x1e3a8a, 'metal'),
      p('box', [0, 1.98, 0], [0.72, 1.15, 0.72], 0x2563eb, 'metal'),
      p('box', [0, 2.92, 0], [0.46, 0.75, 0.46], 0x38bdf8, 'metal'),
      p('cyl', [0, 3.65, 0], [0.06, 0.75, 0.06], 0xfde68a, 'metal'),
      p('box', [0, 1.40, 0], [0.99, 0.09, 0.99], 0x7dd3fc, 'neon'),
      p('box', [0, 2.54, 0], [0.75, 0.09, 0.75], 0xfef08a, 'neon'),
      p('box', [0, 0.74, 0], [0.98, 0.85, 0.64], 0xbae6fd, 'window'),
      p('box', [0, 1.98, 0], [0.74, 0.75, 0.48], 0xfde68a, 'window')
    ]
  });

  // 22. 浮空奇迹塔（塔身合批 + 顶层旋转黄金悬浮光环）
  registerModel('skyneedle', {
    parts: [
      p('box',  [0, 0.03, 0], [1.46, 0.06, 1.46], 0x334155),
      p('cyl',  [0, 0.76, 0], [1.1,  1.4,  1.1],  0xe2e8f0, 'metal'),
      p('cone', [0, 2.55, 0], [0.64, 2.2,  0.64], 0x38bdf8, 'metal')
    ],
    createAnimated: function (THREE, registerGlowMat) {
      const halo = new THREE.Group();
      halo.position.y = 3.15;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.055, 10, 28), registerGlowMat(0xfbbf24, 'neon'));
      ring.rotation.x = 1.2;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), registerGlowMat(0xfef08a, 'neon'));
      gem.position.y = 0.55;
      halo.add(ring, gem);
      return { obj: halo, axis: 'y', speed: 1.35 };
    }
  });

  return {
    get: function (id) { return registry[id]; },
    register: registerModel,
    listIds: function () { return Object.keys(registry); }
  };
})();
