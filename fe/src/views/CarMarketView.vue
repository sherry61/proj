<template>
  <div class="page">
    <div class="layout">
      <!-- 左侧导航栏 -->
      <aside class="sidenav">
        <!-- 1) 顶部搜索框 -->
        <div class="search-block">
          <input
            v-model="keyword"
            class="search-input"
            placeholder="搜索资产 / 场景 / 模型..."
          />
        </div>

        <!-- 2) 地区一行横排 -->
        <div class="region-row">
          <button
            v-for="r in regions"
            :key="r.key"
            class="region-chip"
            :class="{ active: currentRegion === r.key }"
            @click="currentRegion = r.key"
          >
            {{ r.name }}
          </button>
        </div>

        <!-- 3) 只放4个大分类 -->
        <div class="sidenav-title">数字资产类型</div>

        <button
          v-for="cat in filteredBigCategories"
          :key="cat.key"
          class="bigcat-item"
          :class="{ active: currentCategory === cat.key }"
          @click="selectCategory(cat.key)"
        >
          <div class="bigcat-name">{{ cat.name }}</div>
          <div class="bigcat-desc">{{ cat.desc }}</div>
        </button>
      </aside>

      <!-- 右侧主内容区 -->
      <main class="content">
        

        <!-- 右侧顶部：子类按钮区 -->
        <section class="subbar" v-if="currentChildren.length">
          <!-- <div class="subbar-title">资产子类型</div> -->
          <div class="subbar-buttons">
            <button
              v-for="sub in currentChildren"
              :key="sub.key"
              class="subbtn"
              :class="{ active: currentSub === sub.key }"
              @click="currentSub = sub.key"
            >
              {{ sub.name }}
            </button>
          </div>
        </section>

        <!-- 面包屑 -->
        <div class="breadcrumb">
          <span>{{ regionName }}</span>
          <span class="sep">/</span>
          <span>{{ categoryName }}</span>
          <span class="sep">/</span>
          <span>{{ subName }}</span>
          <span class="assets-meta">共 {{ filteredAssets.length }} 条</span>
        </div>
          

        <!-- hero -->
        <!-- <section class="hero" >
          <h2>{{ subName || "请选择资产子类型" }}</h2>
          <p class="hero-desc">
            {{ subDetail || "在左侧选择地区与资产大类，然后在上方选择子类X型。" }}
          </p>
        </section> -->

        <!-- 信息卡片 -->
        <section class="cards">
          <div class="card" v-for="(tip, i) in detailCards" :key="i">
            <div class="card-title">{{ tip.title }}</div>
            <div class="card-body">{{ tip.body }}</div>
          </div>
        </section>

        <!-- 资产展示区域（mock，无图片） -->
        <section class="assets-section">

          <div class="assets-grid">
            <div
              class="asset-card"
              v-for="asset in paginatedAssets"
              :key="asset.id"
              @click="selectAsset(asset)"
            >
              <div class="asset-top">
                <div class="asset-name">{{ asset.asset_name }}</div>
                <div class="asset-tag">{{ asset.subTypeName }}</div>
              </div>

              <div class="asset-row"><span>领域</span><b>{{ asset.industry }}</b></div>
              <div class="asset-row"><span>价格</span><b>{{ asset.price }} ETH</b></div>
              <div class="asset-row"><span>哈希</span><b>{{ truncateHash(asset.file_hash) }}</b></div>
              <div class="asset-row"><span>来源</span><b>{{ asset.regionName }}</b></div>

              <div class="asset-desc">
                {{ asset.description }}
              </div>

              <div class="asset-footer">
                <button class="buy-btn" @click.stop="buyAsset(asset)">购买</button>
                <button class="detail-btn" @click.stop="openDetail(asset)">详情</button>
              </div>
            </div>
          </div>

          <!-- 简易分页（测试用） -->
          <div class="pagination">
            <button :disabled="currentPage===1" @click="currentPage--">上一页</button>
            <span>第 {{ currentPage }} / {{ totalPages }} 页</span>
            <button :disabled="currentPage===totalPages" @click="currentPage++">下一页</button>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";

const keyword = ref("");

/** 地区 */
const regions = [
  { key: "bj", name: "北京" },
  { key: "sh", name: "上海" },
  { key: "gz", name: "广州" },
  { key: "sz", name: "深圳" },
];
const currentRegion = ref("bj");

/** 资产分类 */
const categories = [
  {
    key: "raw",
    name: "原始感知类资产",
    desc: "传感器 / 车端原始数据",
    children: [
      { key: "raw_video", name: "车端/路侧视频", brief: "脱敏后原始视频流" },
      { key: "raw_lidar", name: "激光雷达点云", brief: "高稀缺高价值点云" },
      { key: "raw_radar", name: "毫米波/路侧雷达", brief: "雷达原始或融合数据" },
      { key: "raw_traj", name: "车辆轨迹/控制指令", brief: "定位、轨迹、加速度等" },
    ],
  },
  {
    key: "scene",
    name: "场景/事件类资产",
    desc: "可交易的场景包",
    children: [
      { key: "scene_pkg", name: "场景数据包", brief: "时间+空间切片索引资产" },
      { key: "event_clip", name: "事件数据资产", brief: "急刹/碰撞/险情片段" },
      { key: "rare_weather", name: "稀缺天气场景", brief: "雨雪/夜间/逆光等" },
      { key: "game_scene", name: "复杂博弈场景", brief: "高交互密度场景库" },
    ],
  },
  {
    key: "struct",
    name: "结构化指标类资产",
    desc: "交通/时空统计要素",
    children: [
      { key: "traffic_metrics", name: "交通指标数据集", brief: "速度/流量/占有率等" },
      { key: "signal_state", name: "信号灯时序/状态", brief: "路口信控周期数据" },
      { key: "lane_topo", name: "车道拓扑/道路几何", brief: "道路结构化要素" },
      { key: "junction_state", name: "路口运行状态", brief: "排队/拥堵/通行效率" },
    ],
  },
  {
    key: "derived",
    name: "衍生类资产",
    desc: "加工后的训练/模型",
    children: [
      { key: "labeled_pkg", name: "标注训练数据包", brief: "OpenX/JSON 标准包" },
      { key: "semantic_ds", name: "语义标注数据", brief: "语义分割/检测结果" },
      { key: "map_update", name: "高精地图增量", brief: "新增/修改/删除要素" },
      { key: "model_ver", name: "模型版本资产", brief: "模型ID/性能摘要" },
      { key: "auth_contract", name: "授权合约资产", brief: "训练/仿真/商用权限" },
    ],
  },
];

const currentCategory = ref("raw");
const currentSub = ref("");

function selectCategory(key) {
  currentCategory.value = key;
  const cat = categories.find(c => c.key === key);
  currentSub.value = cat?.children?.[0]?.key || "";
}

/** 左侧过滤大类 */
const filteredBigCategories = computed(() => {
  const k = keyword.value.trim().toLowerCase();
  if (!k) return categories;
  return categories.filter(cat => {
    if ((cat.name + cat.desc).toLowerCase().includes(k)) return true;
    return cat.children.some(sub =>
      (sub.name + sub.brief).toLowerCase().includes(k)
    );
  });
});

/** 当前大类下的子类（受搜索过滤） */
const currentChildren = computed(() => {
  const cat = categories.find(c => c.key === currentCategory.value);
  if (!cat) return [];
  const k = keyword.value.trim().toLowerCase();
  if (!k) return cat.children;
  return cat.children.filter(sub =>
    (sub.name + sub.brief).toLowerCase().includes(k)
  );
});

/** 面包屑信息 */
const regionName = computed(() =>
  regions.find(r => r.key === currentRegion.value)?.name || ""
);
const categoryName = computed(() =>
  categories.find(c => c.key === currentCategory.value)?.name || ""
);
const subName = computed(() => {
  const cat = categories.find(c => c.key === currentCategory.value);
  return cat?.children.find(s => s.key === currentSub.value)?.name || "";
});

/** 子类型详情 */
// const subDetailMap = {
//   raw_video: "脱敏后的车端/路侧视频原始数据，用于感知训练、回放验证。",
//   raw_lidar: "激光雷达点云原始包，稀缺且不可复现，上链哈希确权。",
//   raw_radar: "毫米波或路侧雷达原始/融合感知结果，用于全天候感知训练。",
//   raw_traj: "车辆轨迹、控制指令、加速度等运行摘要，用于仿真与安全验证。",
//   scene_pkg: "“时间片+空间范围”的多传感器场景索引资产，可拆分交易。",
//   event_clip: "急刹、碰撞、险情、违规等特殊事件片段资产。",
//   rare_weather: "雨雪/夜间/逆光/施工区等稀缺场景资产。",
//   game_scene: "高交互密度场景，用于预测/规划训练。",
//   traffic_metrics: "速度、流量、占有率等时空统计资产。",
//   signal_state: "信号灯时序/状态资产，支持信控策略训练。",
//   lane_topo: "车道拓扑、道路几何等时空要素资产。",
//   junction_state: "路口排队、拥堵、通行效率等运行状态数据。",
//   labeled_pkg: "标准化训练数据包，便于跨机构复用与交易。",
//   semantic_ds: "语义分割/检测标注数据集，高价值训练资产。",
//   map_update: "高精地图增量更新资产（版本/范围/变更记录）。",
//   model_ver: "模型版本资产（性能摘要、适用场景、授权规则）。",
//   auth_contract: "数据使用权/授权合约，定义训练/仿真/商用权限。"
// };
// const subDetail = computed(() => subDetailMap[currentSub.value] || "");

/** 右侧说明卡片 */
// const detailCards = computed(() => {
//   if (!currentSub.value) return [];
//   return [
//     { title: "链上要素", body: "资产ID、哈希、元数据、版本、采集主体等（原始数据链下）。" },
//     { title: "典型用途", body: "模型训练 / 场景库 / 仿真 / 地图更新 / 审计监管。" },
//     { title: "交易/授权", body: "支持按场景包/数据集/模型授权；可配置次数、期限等。" },
//   ];
// });

/** mock 资产数据（测试用，不放图片） */
const mockAssets = ref([
  {
    id: "A001",
    asset_name: "北京-雨夜路口场景包-001",
    categoryKey: "scene",
    subKey: "rare_weather",
    subTypeName: "稀缺天气场景",
    industry: "自动驾驶",
    price: 120,
    file_hash: "0x9f2a7c1d8b5e3f00112233445566778899aabbcc",
    regionKey: "bj",
    regionName: "北京",
    description: "包含雨夜+路口多车道交互，带多传感器索引。",
  },
  {
    id: "A002",
    asset_name: "上海-激光雷达点云-高速-014",
    categoryKey: "raw",
    subKey: "raw_lidar",
    subTypeName: "激光雷达点云",
    industry: "自动驾驶",
    price: 200,
    file_hash: "0x7a1b2c3d4e5f60718293a4b5c6d7e8f90011aa22",
    regionKey: "sh",
    regionName: "上海",
    description: "高速变道+跟驰场景，稀缺点云片段。",
  },
  {
    id: "A003",
    asset_name: "广州-信号灯时序数据-天河-07",
    categoryKey: "struct",
    subKey: "signal_state",
    subTypeName: "信号灯时序/状态",
    industry: "智能交通",
    price: 80,
    file_hash: "0x1234567890abcdef1234567890abcdef12345678",
    regionKey: "gz",
    regionName: "广州",
    description: "天河核心路口 24h 信控周期与状态统计。",
  },
  {
    id: "A004",
    asset_name: "深圳-模型版本-感知v2.3",
    categoryKey: "derived",
    subKey: "model_ver",
    subTypeName: "模型版本资产",
    industry: "自动驾驶",
    price: 300,
    file_hash: "0xabcdabcdabcdabcdabcdabcdabcdabcdabcdabcd",
    regionKey: "sz",
    regionName: "深圳",
    description: "感知模型 v2.3，含性能摘要与授权策略。",
  },
  {
    id: "A005",
    asset_name: "北京-车端视频-早高峰-002",
    categoryKey: "raw",
    subKey: "raw_video",
    subTypeName: "车端/路侧视频",
    industry: "自动驾驶",
    price: 60,
    file_hash: "0x99887766554433221100ffeeddccbbaa11223344",
    regionKey: "bj",
    regionName: "北京",
    description: "早高峰主干道车端脱敏视频流。",
  },{
    id: "A005",
    asset_name: "北京-车端视频-早高峰-002",
    categoryKey: "raw",
    subKey: "raw_video",
    subTypeName: "车端/路侧视频",
    industry: "自动驾驶",
    price: 60,
    file_hash: "0x99887766554433221100ffeeddccbbaa11223344",
    regionKey: "bj",
    regionName: "北京",
    description: "早高峰主干道车端脱敏视频流。",
  },{
    id: "A005",
    asset_name: "北京-车端视频-早高峰-001",
    categoryKey: "raw",
    subKey: "raw_video",
    subTypeName: "车端/路侧视频",
    industry: "自动驾驶",
    price: 60,
    file_hash: "0x99887766554433221100ffeeddccbbaa11223344",
    regionKey: "bj",
    regionName: "北京",
    description: "早高峰主干道车端脱敏视频流。",
  },{
    id: "A005",
    asset_name: "北京-车端视频-晚高峰-002",
    categoryKey: "raw",
    subKey: "raw_video",
    subTypeName: "车端/路侧视频",
    industry: "自动驾驶",
    price: 60,
    file_hash: "0x99887766554433221100ffeeddccbbaa11223344",
    regionKey: "bj",
    regionName: "北京",
    description: "早高峰主干道车端脱敏视频流。",
  },
  {
    id: "A006",
    asset_name: "上海-事件资产-急刹险情-09",
    categoryKey: "scene",
    subKey: "event_clip",
    subTypeName: "事件数据资产",
    industry: "自动驾驶",
    price: 150,
    file_hash: "0x55aa66bb77cc88dd99ee00ff1122334455667788",
    regionKey: "sh",
    regionName: "上海",
    description: "急刹+切入险情片段，适配安全训练。",
  },
]);

/** 资产过滤：地区 + 大类 + 子类 + 搜索 */
const filteredAssets = computed(() => {
  const k = keyword.value.trim().toLowerCase();
  return mockAssets.value.filter(a => {
    const hitRegion = a.regionKey === currentRegion.value;
    const hitCat = a.categoryKey === currentCategory.value;
    const hitSub = currentSub.value ? a.subKey === currentSub.value : true;
    const hitKeyword = !k || (a.asset_name + a.description).toLowerCase().includes(k);
    return hitRegion && hitCat && hitSub && hitKeyword;
  });
});

/** 前端分页 */
const pageSize = ref(8);
const currentPage = ref(1);

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredAssets.value.length / pageSize.value))
);

const paginatedAssets = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredAssets.value.slice(start, start + pageSize.value);
});

/** 切换筛选时重置页码 */
watch([currentRegion, currentCategory, currentSub, keyword], () => {
  currentPage.value = 1;
});

/** 工具方法 & 行为占位 */
function truncateHash(hash) {
  return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
}
function selectAsset(asset) {
  console.log("select asset:", asset);
  // 后续：router.push(...)
}
function buyAsset(asset) {
  console.log("buy asset:", asset);
}
function openDetail(asset) {
  console.log("open detail:", asset);
}

// 初始化默认子类
selectCategory(currentCategory.value);
</script>

<style scoped>
/* 整体浅色系 */
.page {
  height: 100%;
  background: #f5f7fb;
  color: #0f172a;
  font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial;
}

.layout {
  display: grid;
  grid-template-columns: 300px 1fr;
  min-height: calc(100vh - 64px);
}

/* 左侧导航栏 */
.sidenav {
  background: #ffffff;
  border-right: 1px solid #e6eaf2;
  padding: 12px;
  overflow-y: auto;
  min-width: 0;
}

/* 搜索框 */
.search-block { padding: 6px 4px 10px; }
.search-input {
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #e5eaf3;
  background: #f7f9fc;
  outline: none;
  transition: .2s;
  font-size: 14px;
}
.search-input:focus {
  background: #fff;
  border-color: #93c5fd;
  box-shadow: 0 0 0 3px rgba(59,130,246,.12);
}

/* 地区一行 */
.region-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  padding: 0 2px 12px;
  border-bottom: 1px dashed #edf0f6;
  margin-bottom: 10px;
}
.region-chip {
  padding: 7px 0;
  border-radius: 999px;
  border: 1px solid #e5eaf3;
  background: #f8fafc;
  font-size: 13px;
  cursor: pointer;
  transition: .2s;
  color: #334155;
}
.region-chip:hover {
  border-color: #bfdbfe;
  background: #eff6ff;
}
.region-chip.active {
  background: #e8f1ff;
  border-color: #60a5fa;
  color: #1d4ed8;
  font-weight: 600;
}

/* 左侧标题 */
.sidenav-title {
  font-weight: 700;
  font-size: 13px;
  color: #475569;
  margin: 8px 4px 10px;
}

/* 大分类按钮 */
.bigcat-item {
  width: 100%;
  text-align: left;
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 12px;
  border: 1px solid #eef2f8;
  background: #fbfcfe;
  cursor: pointer;
  transition: .2s;
}
.bigcat-item:hover {
  background: #f5f8ff;
  border-color: #dbeafe;
}
.bigcat-item.active {
  background: #eef5ff;
  border-color: #93c5fd;
  box-shadow: 0 0 0 2px rgba(59,130,246,.10) inset;
}
.bigcat-name {
  font-weight: 700;
  font-size: 14px;
}
.bigcat-desc {
  font-size: 12px;
  color: #64748b;
  margin-top: 2px;
}

/* 右侧内容区 */
.content {
  padding: 16px 20px;
  background: #f5f7fb;
  overflow-y: auto;
}

.breadcrumb {
  font-size: 12px;
  color: #64748b;
  margin-bottom: 10px;
}
.sep { margin: 0 6px; opacity: .6; }

/* 子类按钮条 */
.subbar {
  background: #ffffff;
  border: 1px solid #eef2f8;
  border-radius: 12px;
  padding: 10px 12px;
  margin-bottom: 10px;
}
.subbar-title {
  font-size: 12px;
  color: #64748b;
  font-weight: 700;
  margin-bottom: 8px;
}
.subbar-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.subbtn {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid #e5eaf3;
  background: #f8fafc;
  font-size: 13px;
  cursor: pointer;
  transition: .2s;
  color: #334155;
}
.subbtn:hover {
  border-color: #bfdbfe;
  background: #eff6ff;
}
.subbtn.active {
  background: #e8f1ff;
  border-color: #60a5fa;
  color: #1d4ed8;
  font-weight: 600;
}

/* hero */
.hero {
  padding: 16px;
  background: linear-gradient(135deg, #eef5ff 0%, #f6fffb 100%);
  border: 1px solid #e6eefc;
  border-radius: 16px;
}
.hero h2 { font-size: 18px; margin: 0 0 4px 0; }
.hero-desc {
  margin: 0;
  font-size: 14px;
  color: #475569;
  line-height: 1.6;
}

/* info cards */
.cards {
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.card {
  padding: 14px;
  background: #fff;
  border: 1px solid #eef2f8;
  border-radius: 14px;
}
.card-title { font-weight: 700; font-size: 14px; margin-bottom: 6px; }
.card-body { font-size: 13px; color: #475569; line-height: 1.6; }

/* assets section */
.assets-section {
  margin-top: 12px;
}
.assets-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 8px 2px 12px;
}
.assets-title {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: #0f172a;
}
.assets-meta {
  font-size: 12px;
  color: #64748b;
  margin-left: 20px;
}

/* 卡片网格 */
.assets-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 14px;
}

.asset-card {
  width: 260px;
  border: 1px solid #e9edf5;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.04);
  padding: 12px;
  cursor: pointer;
  transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease;
}
.asset-card:hover {
  transform: translateY(-2px);
  border-color: #c7d2fe;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.08);
}

.asset-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.asset-name {
  font-weight: 800;
  font-size: 14px;
  color: #0f172a;
  line-height: 1.4;
  flex: 1;
}
.asset-tag {
  font-size: 12px;
  padding: 3px 8px;
  border-radius: 999px;
  background: #eef2ff;
  color: #4338ca;
  border: 1px solid #e0e7ff;
  white-space: nowrap;
}

.asset-row {
  display: flex;
  justify-content: space-between;
  font-size: 12.5px;
  color: #475569;
  padding: 3px 0;
}
.asset-row b {
  color: #0f172a;
  font-weight: 700;
}

.asset-desc {
  margin-top: 6px;
  font-size: 12.5px;
  color: #64748b;
  line-height: 1.55;
  min-height: 38px;
}

/* 卡片底部按钮 */
.asset-footer {
  margin-top: 10px;
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
.buy-btn, .detail-btn {
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  border: 1px solid #e5eaf3;
  background: #f8fafc;
  cursor: pointer;
  transition: .2s;
}
.buy-btn {
  background: #e8f1ff;
  border-color: #93c5fd;
  color: #1d4ed8;
  font-weight: 700;
}
.buy-btn:hover { background: #dbeafe; }
.detail-btn:hover { background: #eef2f8; }

/* 简易分页 */
.pagination {
  margin-top: 14px;
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #64748b;
}
.pagination button {
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid #e5eaf3;
  background: #fff;
  cursor: pointer;
}
.pagination button:disabled {
  opacity: .5;
  cursor: not-allowed;
}
</style>
