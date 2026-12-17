# 星穹演化 · Dyson Genesis (模块化 3D 星球增量游戏)

无需任何打包工具（zero-build），解压后直接推送到 GitHub 仓库即可通过 **GitHub Pages** 部署游玩！

## 目录结构

```text
dyson-genesis/
├── index.html              # 主页面入口与 HUD 结构
├── css/
│   └── styles.css          # 玻璃拟态 UI 与悬浮动画样式
├── js/
│   ├── config.js           # 全局常量、相机预设、36 项升级/巨构/科技数据
│   ├── audio.js            # Web Audio 合成音效引擎
│   ├── textures.js         # 程序化 PBR 纹理（星球/云层/光伏格栅/月球陨石坑/大厦夜窗）
│   ├── game.js             # Three.js 场景、交互、经济系统、飞升与主循环
│   └── models/
│       ├── surface.js      # 10 种精细地表建筑建模与动画（往复钻井、风塔、电磁弹射轨等）
│       ├── orbit.js        # 9 种精细近地轨道设施建模与动画（双舱太空电梯、船坞焊弧、采矿激光等）
│       ├── dyson.js        # 9 种戴森巨构与奇观建模与动画（光包戴森环、虫洞星门、黑洞喷流等）
│       └── techVfx.js      # 8 项科技倍增专属 3D 特效
└── README.md
```

## 后期扩展指南

1. **新增建筑**：在 `js/config.js` 的 `DG.UPGRADES` 中追加一项配置，并在 `DG.MAX_VISUALS` 中设置同屏最大模型数。
2. **新增 3D 建模**：在 `js/models/surface.js`、`orbit.js` 或 `dyson.js` 的 `switch (id)` 中增加对应 `case`，并把需要逐帧运动的物体 `push` 进 `animatedItems` 即可自动驱动。

## GitHub Pages 部署步骤

1. 在 GitHub 新建仓库（如 `dyson-genesis`），将本目录内所有文件上传到仓库根目录。
2. 打开仓库 **Settings → Pages**。
3. 在 **Source** 选择 **Deploy from a branch**，分支选 `main`、目录选 `/ (root)`，点击 **Save** 即可上线。
