# 微光之城 · Lumina City 3D

基于 Three.js GPU Instancing 合批渲染的 3D 城市生长放置小游戏，可直接部署到 GitHub Pages。

## 目录结构

```
lumina-city-3d/
├── index.html              # 页面入口
├── css/style.css           # 界面样式（含白天/夜景主题）
└── js/
    ├── buildings-config.js # 建筑数值、跨周目蓝图与里程碑配置
    ├── models.js           # 3D 建筑建模注册表（22种建模，方便扩展）
    ├── city-engine.js      # GPU InstancedMesh 合批渲染引擎与动态扩岛
    └── game.js             # 游戏主循环、经济系统与存档管理
```

## 如何快速新增一种 3D 建筑建模

1. 打开 `js/buildings-config.js`，在 `BUILDINGS` 数组追加一项（确保 `id` 唯一）：
   ```js
   { id: 'pagoda', cat: 'won', icon: '🏯', name: '东方宝塔', cost: 18000, inc: 560, pop: 210, desc: '层檐飞翘的古风木塔。' }
   ```
2. 打开 `js/models.js`，用 `registerModel` 注册它的 3D 几何部件：
   ```js
   registerModel('pagoda', {
     parts: [
       p('box', [0, 0.03, 0], [1.46, 0.06, 1.46], 0x64748b),
       p('box', [0, 0.40, 0], [0.76, 0.68, 0.76], 0x991b1b),
       p('pyr', [0, 0.90, 0], [1.10, 0.34, 1.10], 0x1e293b),
       p('box', [0, 1.25, 0], [0.54, 0.46, 0.54], 0xb91c1c),
       p('pyr', [0, 1.62, 0], [0.84, 0.32, 0.84], 0x1e293b),
       p('box', [0, 0.42, 0], [0.78, 0.22, 0.36], 0xfde68a, 'window')
     ]
   });
   ```
3. 刷新页面即可生效，所有静态部件都会自动进入 GPU 合批渲染！

## 部署到 GitHub Pages

将本目录内全部文件推送至 GitHub 仓库根目录（或 `docs/`），在仓库 `Settings → Pages` 中启用即可直接访问。
