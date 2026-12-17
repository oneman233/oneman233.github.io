/**
 * buildings-config.js
 * 建筑数值表、城市人口等级表、跨周目蓝图天赋与成就配置。
 * 新增建筑步骤：
 *   1. 在下方 BUILDINGS 数组追加一条配置（指定唯一 id）
 *   2. 在 js/models.js 中为该 id 注册 3D 建模配方即可自动生效！
 */
window.CITY_CONFIG = (function () {
  'use strict';

  const BUILDINGS = [
    // 居住与生态 (res)
    { id: 'cottage',     cat: 'res', icon: '🏡', name: '红瓦木屋',     cost: 15,      inc: 0.8,   pop: 4,    desc: '尖顶红瓦与暖光窗棂的温馨小屋。' },
    { id: 'park',        cat: 'res', icon: '🌳', name: '樱花公园',     cost: 45,      inc: 2.2,   pop: 8,    desc: '樱花树、松柏与喷泉交织的城市绿肺。' },
    { id: 'townhouse',   cat: 'res', icon: '🏘️', name: '欧式联排',     cost: 130,     inc: 6.0,   pop: 18,   desc: '马卡龙色阶梯式双层联排住宅。' },
    { id: 'villa',       cat: 'res', icon: '🏖️', name: '泳池别墅',     cost: 420,     inc: 17,    pop: 24,   desc: '带碧蓝露天泳池与阳伞的现代宅邸。' },
    { id: 'apartment',   cat: 'res', icon: '🏢', name: '花园公寓',     cost: 1350,    inc: 48,    pop: 65,   desc: '错层阳台与屋顶绿洲的高层住宅楼。' },
    { id: 'botanical',   cat: 'res', icon: '🪴', name: '水晶植物园',   cost: 4800,    inc: 155,   pop: 90,   desc: '晶莹玻璃穹顶下封存的微缩热带雨林。' },

    // 商业与文旅 (com)
    { id: 'bakery',      cat: 'com', icon: '☕', name: '街角咖啡馆',   cost: 80,      inc: 3.8,   pop: 6,    desc: '红白条纹遮阳棚与露天咖啡座。' },
    { id: 'market',      cat: 'com', icon: '🎪', name: '星光市集',     cost: 280,     inc: 12,    pop: 15,   desc: '双峰彩篷摊位与暖黄灯串的热闹集市。' },
    { id: 'hotel',       cat: 'com', icon: '🏨', name: '海景大酒店',   cost: 2400,    inc: 85,    pop: 110,  desc: '退台式度假高塔与顶层无边泳池。', preferCoast: true },
    { id: 'mall',        cat: 'com', icon: '🛍️', name: '霓虹购物中心', cost: 8500,    inc: 280,   pop: 180,  desc: '流线玻璃中庭与炫彩屋顶巨幕。' },
    { id: 'ferris',      cat: 'com', icon: '🎡', name: '海岸摩天轮',   cost: 22000,   inc: 680,   pop: 260,  desc: '实时旋转的七彩观景摩天轮。', preferCoast: true },
    { id: 'stadium',     cat: 'com', icon: '🏟️', name: '璀璨竞技场',   cost: 68000,   inc: 1950,  pop: 520,  desc: '椭圆看台、绿茵场与四座高耸探照灯。' },

    // 工业与交通 (ind)
    { id: 'windmill',    cat: 'ind', icon: '🌬️', name: '生态风车',     cost: 220,     inc: 9.5,   pop: 5,    desc: '迎风徐徐转动的洁白三叶风电塔。' },
    { id: 'solar',       cat: 'ind', icon: '☀️', name: '光伏阵列',     cost: 780,     inc: 30,    pop: 10,   desc: '整列蔚蓝单晶硅板与变电枢纽。' },
    { id: 'station',     cat: 'ind', icon: '🚉', name: '玻璃轨交站',   cost: 3600,    inc: 120,   pop: 95,   desc: '弧形钢玻穹顶与发光钟楼的城市枢纽。' },
    { id: 'harbor',      cat: 'ind', icon: '🗼', name: '海港灯塔',     cost: 14000,   inc: 440,   pop: 140,  desc: '红白条纹灯塔与实时旋转的指引光束。', preferCoast: true },
    { id: 'datacenter',  cat: 'ind', icon: '💾', name: '量子算力中心', cost: 45000,   inc: 1350,  pop: 240,  desc: '脉动青蓝灯带的黑曜石超算方阵。' },

    // 地标与奇观 (won)
    { id: 'clocktower',  cat: 'won', icon: '🕰️', name: '黄金大钟楼',   cost: 11000,   inc: 350,   pop: 120,  desc: '四面鎏金钟盘与青铜尖顶的古典塔楼。' },
    { id: 'museum',      cat: 'won', icon: '🏛️', name: '艺术博物馆',   cost: 34000,   inc: 1020,  pop: 300,  desc: '爱奥尼柱廊与鎏金穹顶的艺术殿堂。' },
    { id: 'observatory', cat: 'won', icon: '🔭', name: '星辰天文台',   cost: 95000,   inc: 2800,  pop: 380,  desc: '缓慢旋转的银色穹顶与黄铜望远镜。' },
    { id: 'skyscraper',  cat: 'won', icon: '🏙️', name: '云端摩天楼',   cost: 260000,  inc: 7600,  pop: 950,  desc: '收分玻璃幕墙与云霄灯带的超高层地标。' },
    { id: 'skyneedle',   cat: 'won', icon: '✨', name: '浮空奇迹塔',   cost: 750000,  inc: 22000, pop: 1800, desc: '塔顶悬浮旋转黄金光环的终极城市奇观。' }
  ];

  // 人口驱动的城市晋升等级（每晋升 1 级获得永久税收倍率与烟花庆贺）
  const CITY_RANKS = [
    { lv: 1, name: '微光小镇',   minPop: 0,     mult: 1.00 },
    { lv: 2, name: '海湾新镇',   minPop: 50,    mult: 1.15 },
    { lv: 3, name: '花园市镇',   minPop: 200,   mult: 1.35 },
    { lv: 4, name: '璀璨都市',   minPop: 600,   mult: 1.65 },
    { lv: 5, name: '国际都会',   minPop: 1800,  mult: 2.10 },
    { lv: 6, name: '云端奇迹城', minPop: 5000,  mult: 2.80 },
    { lv: 7, name: '星海超巨城', minPop: 15000, mult: 4.00 }
  ];

  // 精简跨周目蓝图天赋（仅 7 项）
  const LEGACY_SKILLS = [
    { id: 'l1', name: '市政起航', icon: '🏗️', cost: 1,  x: 250, y: 42,  req: [],             desc: '每次迁都新周目，初始自带 $800 资金与 3 座红瓦木屋。' },
    { id: 'l2', name: '规划折扣', icon: '🏷️', cost: 2,  x: 135, y: 115, req: ['l1'],         desc: '全部建筑的建造成本永久降低 15%。' },
    { id: 'l3', name: '繁荣倍增', icon: '💎', cost: 2,  x: 365, y: 115, req: ['l1'],         desc: '每枚未消耗的城市蓝图额外提供 +30% 全市税收。' },
    { id: 'l4', name: '庆典狂欢', icon: '🎆', cost: 4,  x: 90,  y: 195, req: ['l2'],         desc: '城市庆典持续时间翻倍（30秒），倍率提升至 4 倍。' },
    { id: 'l5', name: '离线市政', icon: '🌙', cost: 5,  x: 250, y: 195, req: ['l2', 'l3'],   desc: '关闭页面时的离线税收效率从 50% 永久提升至 100%。' },
    { id: 'l6', name: '自动巡航', icon: '🎈', cost: 6,  x: 410, y: 195, req: ['l3'],         desc: '自动捕获路过的金色飞艇，并解锁「自动庆典」开关。' },
    { id: 'l7', name: '理想之都', icon: '👑', cost: 12, x: 250, y: 262, req: ['l4', 'l5', 'l6'], desc: '终极蓝图：全市税收永久 ×3，全城夜景绽放金色光晕。' }
  ];

  const MILESTONES = [
    { id: 'm_b10',   icon: '🏡', name: '小镇成型',   desc: '实景建造 10 栋建筑',      check: (s, api) => api.totalBuildings(s) >= 10 },
    { id: 'm_b50',   icon: '🌆', name: '连片街区',   desc: '实景建造 50 栋建筑',      check: (s, api) => api.totalBuildings(s) >= 50 },
    { id: 'm_b150',  icon: '🏙️', name: '巨型都市',   desc: '实景建造 150 栋建筑',     check: (s, api) => api.totalBuildings(s) >= 150 },
    { id: 'm_var10', icon: '🎨', name: '百花齐放',   desc: '解锁 10 种不同 3D 建筑',  check: (s, api) => api.distinctTypes(s) >= 10 },
    { id: 'm_var22', icon: '🏛️', name: '全图鉴奇观', desc: '点亮全部 22 种 3D 建筑',  check: (s, api) => api.distinctTypes(s) >= 22 },
    { id: 'm_pop1k', icon: '👥', name: '千人繁荣',   desc: '常住人口达到 1,000',      check: (s, api) => api.getPopulation(s) >= 1000 },
    { id: 'm_fest3', icon: '🎆', name: '不夜之城',   desc: '举办 3 次城市庆典',       check: (s) => s.stats.festivals >= 3 },
    { id: 'm_pres1', icon: '📐', name: '新城纪元',   desc: '完成至少 1 次迁都重建',   check: (s) => s.stats.prestiges >= 1 }
  ];

  return { BUILDINGS, CITY_RANKS, LEGACY_SKILLS, MILESTONES };
})();
