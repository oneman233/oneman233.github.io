// =========================================================================
// 游戏全局配置与 36 项升级/巨构/科技数据（便于直接在此文件扩展新建筑）
// =========================================================================
window.DG = window.DG || {};

DG.SAVE_KEY = 'dyson_genesis_save_v2';
DG.PLANET_RADIUS = 3.2;
DG.STAR_POS = new THREE.Vector3(38, 16, -32);

DG.CAM_PRESETS = {
  overview: { radius: 16.5, phi: 1.22 },
  surface: { radius: 5.9, phi: 1.28 },
  orbit: { radius: 11.2, phi: 1.15 },
  dyson: { radius: 32.0, phi: 1.05 }
};

DG.MAX_VISUALS = {
  solar_array: 20, wind_turbine: 16, mining_rig: 14, geothermal: 12,
  hydro_farm: 14, fusion_plant: 12, arcology: 16, mass_driver: 2,
  quantum_hub: 8, planet_core: 1,
  scout_sat: 14, relay_net: 18, solar_mirror: 12, space_elevator: 3,
  orbital_dock: 4, habitat_ring: 1, shield_grid: 1, asteroid_harvester: 1, lunar_base: 1,
  dyson_node: 20, dyson_ring_inner: 1, dyson_ring_outer: 1, dyson_swarm: 1,
  star_lifter: 1, matrioshka_shell: 1, warp_beacon: 1, kugelblitz_core: 1, ascension_ark: 1,
  tidal_station: 10, maglev_ring: 2, radar_array: 10, particle_collider: 4, carbon_spire: 12,
  laser_defense: 10, ice_extractor: 8, volcano_tap: 8, sky_bridge: 4, weather_control: 8,
  gps_constellation: 1, space_hotel: 4, solar_sail_fleet: 10, cryo_vault: 6, debris_sweeper: 8,
  fuel_depot: 5, telescope_array: 6, bio_station: 4, power_beaming: 6, ion_buoy: 8,
  shkadov_thruster: 1, nicoll_dyson_beam: 1, alderson_disk: 1, penrose_sphere: 1, quasar_beacon: 1,
  neutron_forge: 1, ringworld_arc: 1, temporal_clock: 1, quantum_entangler: 1, omega_monolith: 1
};

DG.UPGRADES = [
  // --- 地表建筑 (10) ---
  { id: 'solar_array', cat: 'surface', icon: '🔆', name: '光伏矩阵', desc: '双翼跟踪支架与格栅化蓝金光伏板，随日照俯仰追踪。', baseCost: 15, scale: 1.15, eps: 1, model: 'solar_array' },
  { id: 'wind_turbine', cat: 'surface', icon: '🌬️', name: '平流层风塔', desc: '带塔顶航标与机舱的巨型三叶涡轮塔群，风叶高速旋转。', baseCost: 120, scale: 1.15, eps: 6, model: 'wind_turbine' },
  { id: 'mining_rig', cat: 'surface', icon: '⛏️', name: '深地钻井', desc: '四脚钢架井塔，往复钻杆、旋转钻头与炽热岩浆蒸汽羽流。', baseCost: 850, scale: 1.15, eps: 32, model: 'mining_rig' },
  { id: 'geothermal', cat: 'surface', icon: '🌋', name: '地热核心站', desc: '八角散热片与旋转排热涡轮穹顶，内部脉动炽热橙光。', baseCost: 5400, scale: 1.15, eps: 140, model: 'geothermal' },
  { id: 'hydro_farm', cat: 'surface', icon: '🌿', name: '生态穹顶', desc: '肋架测地玻璃穹顶，内部微缩林冠与旋转生态光柱。', baseCost: 34000, scale: 1.15, eps: 620, model: 'hydro_farm' },
  { id: 'fusion_plant', cat: 'surface', icon: '⚛️', name: '托卡马克聚变堆', desc: '8 组磁约束线圈环绕高速旋转的高能青蓝等离子体环。', baseCost: 220000, scale: 1.15, eps: 2800, model: 'fusion_plant' },
  { id: 'arcology', cat: 'surface', icon: '🏙️', name: '生态巨塔群', desc: '多层退台式未来摩天塔，带空中花园、闪烁航标与飞行车灯。', baseCost: 1450000, scale: 1.15, eps: 12500, model: 'arcology' },
  { id: 'mass_driver', cat: 'surface', icon: '🚄', name: '赤道电磁弹射轨', desc: '12 组加速线圈组成的赤道导轨，发光货舱循环高速弹射！', baseCost: 9800000, scale: 1.15, eps: 56000, model: 'mass_driver' },
  { id: 'quantum_hub', cat: 'surface', icon: '🔷', name: '量子算力尖塔', desc: '三座悬浮棱柱与双层反向陀螺环，拱卫上下律动的光晶核心。', baseCost: 68000000, scale: 1.15, eps: 260000, model: 'quantum_hub' },
  { id: 'planet_core', cat: 'surface', icon: '🌐', name: '行星地核引擎', desc: '装甲约束环包裹赤道与极地能量脉络，流动光点环绕全球。', baseCost: 520000000, scale: 1.16, eps: 1300000, model: 'planet_core' },
  { id: 'tidal_station', cat: 'surface', icon: '🌊', name: '潮汐发电闸', desc: '双叶水轮涡旋与拍岸光沫，昼夜汲取洋流汐能。', baseCost: 65, scale: 1.15, eps: 3.5, model: 'tidal_station', v2: true },
  { id: 'maglev_ring', cat: 'surface', icon: '🚝', name: '磁悬浮环城线', desc: '高架超导环线搭载高速发光磁浮列车绕星疾驰。', baseCost: 420, scale: 1.15, eps: 15, model: 'maglev_ring', v2: true },
  { id: 'radar_array', cat: 'surface', icon: '📻', name: '深空雷达阵', desc: '双轴扫描巨型抛物天线，实时发射翠绿脉冲波。', baseCost: 2400, scale: 1.15, eps: 72, model: 'radar_array', v2: true },
  { id: 'particle_collider', cat: 'surface', icon: '💫', name: '地表强子对撞环', desc: '超导磁环内青紫双束高能粒子逆向高速对撞。', baseCost: 16000, scale: 1.15, eps: 360, model: 'particle_collider', v2: true },
  { id: 'carbon_spire', cat: 'surface', icon: '🌳', name: '碳捕集巨树', desc: '四层翠绿生态净化环律动，顶端升腾清新光雾。', baseCost: 92000, scale: 1.15, eps: 1450, model: 'carbon_spire', v2: true },
  { id: 'laser_defense', cat: 'surface', icon: '🔫', name: '轨道防卫激光塔', desc: '双联装旋转炮塔，周期性向高空发射高能红光脉冲。', baseCost: 580000, scale: 1.15, eps: 6800, model: 'laser_defense', v2: true },
  { id: 'ice_extractor', cat: 'surface', icon: '❄️', name: '极地冰芯钻站', desc: '矗立于两极的双储罐冰芯钻塔，升腾极寒白雾光环。', baseCost: 3800000, scale: 1.15, eps: 28000, model: 'ice_extractor', v2: true },
  { id: 'volcano_tap', cat: 'surface', icon: '🔥', name: '熔岩虹吸井', desc: '玄武岩火山口虹吸光柱，将炽热地火汇入悬浮冷凝晶。', baseCost: 25000000, scale: 1.15, eps: 120000, model: 'volcano_tap', v2: true },
  { id: 'sky_bridge', cat: 'surface', icon: '🌉', name: '跨洋悬浮桥', desc: '横跨大洋的优雅发光拱桥，桥面光车往返穿梭。', baseCost: 165000000, scale: 1.16, eps: 520000, model: 'sky_bridge', v2: true },
  { id: 'weather_control', cat: 'surface', icon: '⛈️', name: '气象调控尖塔', desc: '高耸离子方尖碑向大气层持续扩散环状电离波。', baseCost: 1200000000, scale: 1.16, eps: 2600000, model: 'weather_control', v2: true },

  // --- 近地轨道 (9) ---
  { id: 'scout_sat', cat: 'orbit', icon: '🛰️', name: '探测卫星群', desc: '镀金箔六角星体、抛物天线与双翼太阳帆，尾端闪烁遥测灯。', baseCost: 450, scale: 1.15, eps: 18, model: 'scout_sat' },
  { id: 'relay_net', cat: 'orbit', icon: '📡', name: '量子中继星链', desc: '搭载三向天线与脉冲扩散光环的高速轨道中继网。', baseCost: 4200, scale: 1.15, eps: 110, model: 'relay_net' },
  { id: 'solar_mirror', cat: 'orbit', icon: '🪞', name: '轨道聚光镜', desc: '背撑桁架与六边形镀金斜切反射面，随轨倾角聚光。', baseCost: 38000, scale: 1.15, eps: 720, model: 'solar_mirror' },
  { id: 'space_elevator', cat: 'orbit', icon: '🛗', name: '太空电梯缆索', desc: '锚固基地、双轨缆索与往复攀升舱，顶端衔接旋转平衡站。', baseCost: 350000, scale: 1.16, eps: 4800, model: 'space_elevator' },
  { id: 'orbital_dock', cat: 'orbit', icon: '🚀', name: '轨道造船厂', desc: '开放式龙门桁架船坞，在建星舰闪烁焊弧，穿梭艇往返巡航。', baseCost: 2900000, scale: 1.15, eps: 27000, model: 'orbital_dock' },
  { id: 'habitat_ring', cat: 'orbit', icon: '⭕', name: '斯坦福居住环', desc: '外装甲环、发光内窗、六向辐条管与反向旋转聚光顶冠。', baseCost: 24000000, scale: 1.16, eps: 155000, model: 'habitat_ring' },
  { id: 'shield_grid', cat: 'orbit', icon: '🛡️', name: '行星六角护盾', desc: '双层呼吸脉冲偏导网格与赤道护盾发生器阵列。', baseCost: 190000000, scale: 1.17, eps: 860000, model: 'shield_grid' },
  { id: 'asteroid_harvester', cat: 'orbit', icon: '☄️', name: '小行星采矿带', desc: '精雕异形小行星带，采矿无人机发射青光激光束实时剥离。', baseCost: 1600000000, scale: 1.16, eps: 4900000, model: 'asteroid_harvester' },
  { id: 'lunar_base', cat: 'orbit', icon: '🌙', name: '月球穹顶基地', desc: '陨石坑纹理月球与连体穹顶殖民地，向主星发射输电激光。', baseCost: 14000000000, scale: 1.18, eps: 29000000, model: 'lunar_base' },
  { id: 'gps_constellation', cat: 'orbit', icon: '🧭', name: '全球导航星群', desc: '三组交叉轨道上的金色三角导航卫星实时组网。', baseCost: 1600, scale: 1.15, eps: 48, model: 'gps_constellation', v2: true },
  { id: 'space_hotel', cat: 'orbit', icon: '🏨', name: '轨道观光酒店', desc: '自转双轮失重度假站，配备金辉长廊与观景穹顶。', baseCost: 14000, scale: 1.15, eps: 310, model: 'space_hotel', v2: true },
  { id: 'solar_sail_fleet', cat: 'orbit', icon: '⛵', name: '光帆护卫舰队', desc: '乘着太阳风编队滑行的菱形镀金光帆舰阵。', baseCost: 95000, scale: 1.15, eps: 1650, model: 'solar_sail_fleet', v2: true },
  { id: 'cryo_vault', cat: 'orbit', icon: '🧊', name: '基因方舟库', desc: '搭载旋转散热翼与翡翠信标的钛合金星际种子库。', baseCost: 750000, scale: 1.15, eps: 9200, model: 'cryo_vault', v2: true },
  { id: 'debris_sweeper', cat: 'orbit', icon: '🧹', name: '轨道清道夫', desc: '高速巡航的钢架清理卫星，闪烁绿色气化激光。', baseCost: 6200000, scale: 1.15, eps: 52000, model: 'debris_sweeper', v2: true },
  { id: 'fuel_depot', cat: 'orbit', icon: '⛽', name: '氦-3燃料站', desc: '6 具高亮青蓝高压球罐环绕桁架中心缓慢自转。', baseCost: 48000000, scale: 1.15, eps: 280000, model: 'fuel_depot', v2: true },
  { id: 'telescope_array', cat: 'orbit', icon: '🔭', name: '太空干涉望远镜', desc: '多层折纸隔热盾配六角镀金主镜阵，凝望深空。', baseCost: 390000000, scale: 1.16, eps: 1550000, model: 'telescope_array', v2: true },
  { id: 'bio_station', cat: 'orbit', icon: '🧪', name: '失重生态实验站', desc: '双联旋转玻璃温室球舱，孕育翠绿星际生态。', baseCost: 3100000000, scale: 1.16, eps: 8600000, model: 'bio_station', v2: true },
  { id: 'power_beaming', cat: 'orbit', icon: '📶', name: '微波输电平台', desc: '六角金色发射阵，向地表脉冲式投射高能微波束。', baseCost: 26000000000, scale: 1.17, eps: 52000000, model: 'power_beaming', v2: true },
  { id: 'ion_buoy', cat: 'orbit', icon: '🚨', name: '离子推进灯塔', desc: '环形信标持续喷射脉冲蓝光离子推进尾焰。', baseCost: 190000000000, scale: 1.18, eps: 280000000, model: 'ion_buoy', v2: true },

  // --- 戴森巨构 (9) ---
  { id: 'dyson_node', cat: 'dyson', icon: '🔸', name: '戴森收集节点', desc: '带背部散热翼与光晶核心的镀金三角集能阵列，呼吸俯仰。', baseCost: 850000, scale: 1.15, eps: 16000, model: 'dyson_node' },
  { id: 'dyson_ring_inner', cat: 'dyson', icon: '💍', name: '戴森内环', desc: '双轨装甲巨环与 24 座散热塔，高能光包沿环高速奔流！', baseCost: 9500000, scale: 1.17, eps: 115000, model: 'dyson_ring_inner' },
  { id: 'dyson_ring_outer', cat: 'dyson', icon: '🪐', name: '戴森外环', desc: '倾斜反向巨环，金钢桁架分段、高耸集能鳍片与闪烁航标。', baseCost: 120000000, scale: 1.17, eps: 820000, model: 'dyson_ring_outer' },
  { id: 'dyson_swarm', cat: 'dyson', icon: '✨', name: '戴森云帆集群', desc: '180 片多倾角金青六角太阳帆组成流动的恒星光海。', baseCost: 1500000000, scale: 1.16, eps: 6200000, model: 'dyson_swarm' },
  { id: 'star_lifter', cat: 'dyson', icon: '⚡', name: '恒星虹吸光束', desc: '多层等离子虹吸光柱，伴随能量脉冲环自母恒星奔涌而来。', baseCost: 18000000000, scale: 1.17, eps: 48000000, model: 'star_lifter' },
  { id: 'matrioshka_shell', cat: 'dyson', icon: '🔮', name: '套娃脑几何壳层', desc: '三层反向旋转的嵌套几何计算网壳，顶点闪烁算力光点。', baseCost: 220000000000, scale: 1.18, eps: 380000000, model: 'matrioshka_shell' },
  { id: 'warp_beacon', cat: 'dyson', icon: '🌀', name: '星门跃迁信标', desc: '8 组锁扣塔架、旋转符文内环与动态涡流虫洞着色器。', baseCost: 2800000000000, scale: 1.18, eps: 3100000000, model: 'warp_beacon' },
  { id: 'kugelblitz_core', cat: 'dyson', icon: '🕳️', name: '奇点黑洞反应炉', desc: '事件视界、光子环、双层旋转吸积盘与两极相对论喷流！', baseCost: 36000000000000, scale: 1.19, eps: 26000000000, model: 'kugelblitz_core' },
  { id: 'ascension_ark', cat: 'dyson', icon: '🛸', name: '维度升维方舟', desc: '流线水晶巨舰配三重反向金色推进环与离子尾焰。', baseCost: 480000000000000, scale: 1.2, eps: 240000000000, model: 'ascension_ark' },
  { id: 'shkadov_thruster', cat: 'dyson', icon: '🪞', name: '什卡多夫推力镜', desc: '悬于母恒星背面的巨型凹面金镜，推动整个星系航行。', baseCost: 35000000, scale: 1.17, eps: 280000, model: 'shkadov_thruster', v2: true },
  { id: 'nicoll_dyson_beam', cat: 'dyson', icon: '🔦', name: '尼科尔戴森光束', desc: '宏伟外轨发射环向深空射出贯穿宇宙的蓝金激光矛！', baseCost: 420000000, scale: 1.17, eps: 2200000, model: 'nicoll_dyson_beam', v2: true },
  { id: 'alderson_disk', cat: 'dyson', icon: '💿', name: '阿尔德森巨盘', desc: '宽广的金属翠绿能量巨盘横亘星轨，外缘金环闪耀。', baseCost: 5200000000, scale: 1.17, eps: 18500000, model: 'alderson_disk', v2: true },
  { id: 'penrose_sphere', cat: 'dyson', icon: '⚛️', name: '彭罗斯能层球', desc: '金青双环正交飞转，攫取暗紫能层核的旋转动能。', baseCost: 65000000000, scale: 1.18, eps: 150000000, model: 'penrose_sphere', v2: true },
  { id: 'quasar_beacon', cat: 'dyson', icon: '🌠', name: '类星体灯塔', desc: '深空水晶尖塔向两极扫射耀眼紫白双锥宇宙灯束。', baseCost: 820000000000, scale: 1.18, eps: 1200000000, model: 'quasar_beacon', v2: true },
  { id: 'neutron_forge', cat: 'dyson', icon: '💠', name: '中子星锻炉', desc: '装甲牢笼囚禁高速脉冲蓝白中子星，倾斜喷射磁极光流。', baseCost: 11000000000000, scale: 1.18, eps: 9600000000, model: 'neutron_forge', v2: true },
  { id: 'ringworld_arc', cat: 'dyson', icon: '🏞️', name: '环形世界生态段', desc: '翠绿大陆弧带嵌于双金壁之间，打造星际栖息奇观。', baseCost: 140000000000000, scale: 1.19, eps: 78000000000, model: 'ringworld_arc', v2: true },
  { id: 'temporal_clock', cat: 'dyson', icon: '🕰️', name: '时空校准浑天仪', desc: '四层金辉嵌套浑天环反向运转，拱卫琥珀奇点核心。', baseCost: 1800000000000000, scale: 1.2, eps: 680000000000, model: 'temporal_clock', v2: true },
  { id: 'quantum_entangler', cat: 'dyson', icon: '🔗', name: '量子纠缠矩阵', desc: '星系两端的紫青四面体以脉动量子光弦跨距实时共振。', baseCost: 24000000000000000, scale: 1.2, eps: 6200000000000, model: 'quantum_entangler', v2: true },
  { id: 'omega_monolith', cat: 'dyson', icon: '🗿', name: '欧米茄方尖碑', desc: '黑曜金边神碑凌空浮起，6 块符文碑与金环环绕守望。', baseCost: 320000000000000000, scale: 1.22, eps: 58000000000000, model: 'omega_monolith', v2: true },

  // --- 科技倍增 (8) ---
  { id: 'auto_clicker', cat: 'tech', icon: '🤖', name: '自主采集无人机', desc: '部署围绕星球飞行的智能无人机，点击功率 ×3 且持续巡航。', baseCost: 300, scale: 1, max: 1, effectText: '点击 ×3' },
  { id: 'plasma_tools', cat: 'tech', icon: '🔥', name: '等离子共振采集', desc: '激活炽热等离子双层火环点击冲击波与余烬粒子带，点击 ×4。', baseCost: 2500, scale: 1, max: 1, effectText: '点击 ×4' },
  { id: 'ai_logistics', cat: 'tech', icon: '🧠', name: '星际AI调度中枢', desc: '部署 12 节点发光神经网络光链星座，所有建筑产出 ×1.5。', baseCost: 18000, scale: 1, max: 1, effectText: '全局 ×1.5' },
  { id: 'nano_assembly', cat: 'tech', icon: '🧬', name: '纳米自复制建造', desc: '释放 260 颗翠绿青蓝纳米光尘蜂群维护地表，地表产出 ×2。', baseCost: 150000, scale: 1, max: 1, effectText: '地表 ×2' },
  { id: 'zero_g_forging', cat: 'tech', icon: '⚙️', name: '微重力超材锻造', desc: '开启轨道琥珀焊弧光环与闪烁焊接信标，轨道产出 ×2。', baseCost: 2200000, scale: 1, max: 1, effectText: '轨道 ×2' },
  { id: 'stellar_optics', cat: 'tech', icon: '🔭', name: '恒星光学超透镜', desc: '在恒星与戴森环间部署金色六角超透镜与聚光锥，巨构 ×2。', baseCost: 45000000, scale: 1, max: 1, effectText: '巨构 ×2' },
  { id: 'dark_matter_tap', cat: 'tech', icon: '🌌', name: '暗物质真空虹吸', desc: '凝聚 340 颗紫晶暗物质星云涡流环绕星系，全局产出 ×2。', baseCost: 1200000000, scale: 1, max: 1, effectText: '全局 ×2' },
  { id: 'kardashev_burst', cat: 'tech', icon: '👑', name: '卡尔达肖夫共鸣', desc: '切换帝王金辉大气层与双重呼吸共鸣巨环，全局产出 ×3！', baseCost: 85000000000, scale: 1, max: 1, effectText: '全局 ×3' }
];
