<template>
  <div class="asset-management">
    <div class="main-content">

      <!-- 加载动画 -->
      <div v-if="isLoading" class="loading-container">
        <div class="spinner"></div>
      </div>

      <div class="content">
        <h2 class="title">
          资产管理
          <!--<div class="data-source-container">
            <span style="font-size: 18px;">数据源：</span>

             <el-select v-model="dataSource" @change="handleDataSourceChange"
              :placeholder="dataSource ? dataSourceLabel : '选择数据源'" class="data-source-selector"
              style="width: 150px; margin-left: 10px;">
              
              <el-option label="已登记资产" value="database"></el-option>
              <el-option label="已购买资产" value="buy"></el-option>

            </el-select> 
          </div>
          -->
        </h2>
        <div class="asset-container">
          <div class="info-row">
            <div class="info-text">
              <img src="@/assets/transaction-icon.png" alt="Info Icon" class="info-icon">
              <span>资产管理</span>
            </div>
          </div>

          <!-- 根据选择的数据源显示不同的信息 -->
          <div v-if="dataSource === 'buy'">

            <!-- 在这里可以添加更多与长安链相关的内容 -->
          </div>
          <div v-else-if="dataSource === 'database'">
            <!-- 在这里可以添加更多与数据库相关的内容 -->
          </div>

          <div class="table-container">
            <!-- 加载指示器 -->
            <div v-if="isLoading" class="loading">加载中...</div>

            <table v-else class="styled-table table-hover-row">
              <thead>
                <tr>
                  <th>资产哈希</th>
                  <th class="nowrap">用户 ID</th>
                  <th>资产名称</th>
                  <th class="nowrap">安全等级</th>
                  <th>资产介绍</th>
                  <th class="nowrap">数量</th>
                  <th>性质</th>
                  <th>状态</th>
                  <th>可出售权益</th> <!-- 新增字段 -->
                
                  <th>备注</th>
                  <th>编辑</th>
                  <th>授权</th> <!-- 新增授权列 -->
                  <th>估值定价</th>
                </tr>
              </thead>
             <tbody>
  <tr v-for="item in currentPageData" :key="item.id">
    <td>
      <div @click="toggleExpand(item)" class="hash-display">
        <span v-if="!item.isExpanded">{{ shortenHash(item.fileHash) }}... 展开</span>
        <span v-else>{{ item.fileHash }} <span @click.stop="toggleExpand(item)" class="collapse">收起</span></span>
      </div>
      ({{ item.algorithm }})
    </td>
    <td>{{ item.userId }}</td>
    <td>{{ item.assetName }}</td>
    <td>{{ item.assetType }}</td>
    <td>{{ item.description }}</td>
    <td class="nowrap">{{ item.number }}</td>
    <td class="nowrap">{{ isIndivisible(item.industry) ? '不可分割' : '可分割' }}</td>
    <td class="nowrap" :class="{
      'gray-text': item.txperm === 0,
      'yellow-text': item.txperm === 1 || item.txperm === 2,
      'green-text': item.txperm === 3,
      'red-text': item.txperm === 9
    }">
      {{
        item.txperm === 0 ? '无状态' :
          item.txperm === 1 ? '已登记' :
            item.txperm === 2 ? '已定价' :
              item.txperm === 3 ? '开放交易' :
                item.txperm === 9 ? '锁定中' :
                  '未知状态'
      }}
    </td>

    <!-- 可出售权益字段，根据已购买或已登记资产来显示 -->
    <td>
      {{ item.canSellAsset ? '所有' : '' }} 
      {{ item.canSellView ? '查阅' : '' }} 
      {{ item.canSellProcess ? '加工' : '' }}
    </td>

    <td>{{ formatRemarks(item.email, item.address) }}</td>
    <td><button @click="openEditModal(item)" class="edit-button">编辑</button></td>
    <td>
      <button :disabled="item.isProxied === 0" @click="handleAuthorization(item)" class="edit-button">授权</button>
    </td>
    <td>
      <button @click="openValuationModal(item)" class="edit-button">估值</button>
    </td>
  </tr>
</tbody>

            </table>

          </div>

          <!-- 授权弹窗 -->
          <!-- 授权弹窗 -->
          <div v-if="showAuthorizationModal" class="modal">
            <div class="modal-content wide-modal">
              <h3>确认授权</h3>
              <p>请选择目标地址并确认授权数量</p>

              <div class="form-row">
                <div class="form-group">
                  <label for="target-address">目标地址</label>
                  <input type="text" id="target-address" v-model="authorizationData.targetAddress" placeholder="请输入目标地址"
                    required />
                </div>
              </div>

              <div class="form-row">
        <div class="form-group">
          <label for="authorization-quantity">授权数量</label>
          <!-- 授权数量输入框根据是否为不可分割资产来禁用 -->
          <input type="number" id="authorization-quantity" v-model="authorizationData.authorizationQuantity"
            min="1" :disabled="isIndivisible(selectedAsset.industry)" required />
        </div>
      </div>

              <div class="button-container">
                <button class="confirm-button" @click="confirmAuthorization">确认授权</button>
                <button class="cancel-button" @click="cancelAuthorization">取消</button>
              </div>
            </div>
          </div>



          <div class="pagination-container">
            <div class="pagination-info">
              {{ pagination.total }} 条，共 {{ pagination.pages }} 页
            </div>
            <div class="pagination-controls">
              <select v-model="pagination.perPage" @change="updatePages">
                <option v-for="option in perPageOptions" :key="option" :value="option">{{ option }} 条/页</option>
              </select>
              <button @click="prevPage" :disabled="pagination.page === 1">上一页</button>
              <span v-for="page in pagination.pages" :key="page" @click="goToPage(page)"
                :class="{ active: pagination.page === page }">
                {{ page }}
              </span>
              <button @click="nextPage" :disabled="pagination.page === pagination.pages">下一页</button>
            </div>
          </div>
        </div>
      </div>
    </div>


    <!-- 授权成功的弹窗 -->
    <div v-if="showAuthorizationSuccessModal" class="modal">
      <div class="modal-content wide-modal">
        <h3>授权成功</h3>
        <p>您已成功授权资产</p>
        <div class="centered-button">
          <button @click="closeAuthorizationSuccessModal">确认</button>
        </div>
      </div>
    </div>


    <!-- Edit Modal Window -->
    <div v-if="showEditModal" class="modal">
      <div class="modal-content wide-modal">
        <h3>
          <img src="@/assets/info-icon.png" alt="Info Icon" class="info-icon-modal"> 编辑资产信息
        </h3>
        <form @submit.prevent="confirmEdit">
          <!-- 在 Edit Modal Window 中修改哈希值部分 -->
          <div class="form-row">
            <div class="form-group">
              <label for="file-hash-modal">哈希值</label>
              <input type="text" id="file-hash-modal" v-model="editAsset.fileHash" disabled />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="asset-type-modal">安全等级</label>
              <input type="text" id="asset-type-modal" v-model="editAsset.assetType" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="description-modal">资产介绍</label>
              <textarea id="description-modal" v-model="editAsset.description"></textarea>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="asset-name-modal">资产名称</label>
              <input type="text" id="asset-name-modal" v-model="editAsset.assetName" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="email-modal">邮箱</label>
              <input type="email" id="email-modal" v-model="editAsset.email" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="address-modal">地址</label>
              <input type="text" id="address-modal" v-model="editAsset.address" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="user-id-modal">状态</label>
              <select id="user-id-modal" v-model="editAsset.txperm">
                <option value="0">无状态</option>
                <option value="1">已登记</option>
                <option value="2">已定价</option>
                <option value="3">开放交易</option>
                <option value="9">锁定中</option>
              </select>
            </div>
          </div>
         <!-- 权益多选框 -->
        <div class="form-row">
          <label for="asset-permissions">选择可出售权益</label>
          <div>
            <input type="checkbox" id="can_sell_asset" v-model="editAsset.canSellAsset" /> 允许出售所有权
            <input type="checkbox" id="can_sell_view" v-model="editAsset.canSellView" /> 允许出售查阅权
            <input type="checkbox" id="can_sell_process" v-model="editAsset.canSellProcess" /> 允许出售加工权
          </div>
        </div>

   <div class="form-row">
  <div class="form-group">
    <label for="transaction-start-time">交易开始时间</label>
    <el-time-picker
      v-model="transactionStartTime"
      placeholder="选择开始时间"
      :picker-options="startTimePickerOptions"
      @change="validateTimeRange"
      :clearable="false"
      :editable="false"
      :arrow-control="false"
      :format="'HH:mm:ss'"
      :value-format="'HH:mm:ss'"
      :picker-type="'time'"
      :use-12h="false"
      :start-placeholder="'开始时间'"
      :end-placeholder="'结束时间'"
      :range-separator="'至'"
    />
  </div>
  <div class="form-group">
    <label for="transaction-end-time">交易结束时间</label>
    <el-time-picker
      v-model="transactionEndTime"
      placeholder="选择结束时间"
      :picker-options="endTimePickerOptions"
      @change="validateTimeRange"
      :clearable="false"
      :editable="false"
      :arrow-control="false"
      :format="'HH:mm:ss'"
      :value-format="'HH:mm:ss'"
      :picker-type="'time'"
      :use-12h="false"
      :start-placeholder="'开始时间'"
      :end-placeholder="'结束时间'"
      :range-separator="'至'"
    />
  </div>
</div>


        <!-- 交易地点选择 -->
        <div class="form-row">
          <div class="form-group">
            <label for="transaction-location">交易地点</label>
            <el-cascader
              v-model="selectedRegionOptions"
              :options="regionData"
              :props="cascaderProps"
              @change="handleRegionChange"
              placeholder="请选择交易地点"
              clearable
            />
          </div>
        </div>


          <div class="form-row buttons">
            <button type="button" @click="closeEditModal">取消</button>
            <button type="submit">确定</button>
          </div>
        </form>
      </div>
    </div>


    <!-- Success Modal -->
    <div v-if="showSuccessModal" class="modal">
      <div class="modal-content wide-modal2">
        <p>修改成功</p>
        <div class="centered-button">
          <button @click="closeSuccessModal">确认</button>
        </div>
      </div>
    </div>
  </div>

 <!-- 估值定价弹窗 -->
<div v-if="showValuationModal" class="modal">
  <div class="modal-content wide-modal" style="width: 800px;">
    <h3>估值定价</h3>

    <!-- 输入参数 -->
    <div v-for="field in inputFields" :key="field.key" class="form-group">
      <label :for="field.key">{{ field.label }}</label>
      <input type="number" v-model.number="params[field.key]" />
      <div style="font-size:12px; color: gray">{{ field.reason }}</div>
    </div>

    <div class="button-container">
      <button @click="submitValuation" class="confirm-button">提交计算</button>
      <button @click="closeValuationModal" class="cancel-button">关闭</button>
    </div>
  </div>
</div>

<!-- 计算结果弹窗 -->
<div v-if="showValuationResultModal" class="modal">
  <div class="modal-content wide-modal" style="width: 600px;">
    <h3>计算结果</h3>
    <table class="styled-table">
      <thead>
        <tr>
          <th>指标</th>
          <th>数值</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="field in resultFields" :key="field.key">
          <td>{{ field.label }}</td>
          <td>{{ valuationResult[field.key] ?? '--' }}</td>
        </tr>
      </tbody>
    </table>
    <div class="button-container">
      <button @click="closeValuationResultModal" class="confirm-button">确认</button>
    </div>
  </div>
</div>


</template>



<!-- <div v-if="showHistoryModal" class="modal">  
  <div class="modal-content">  
    <h3>历史版本</h3>  
    <ul class="version-list">  
        <li v-for="(version, index) in historyData" :key="version.id" style="text-align: left;">
    第{{ index + 1 }}次编辑 (库中序号{{ version.id }}) --介绍「{{ version.description }}」
    <span v-if="version.additionalInfo">{{ version.additionalInfo }}</span>
</li>
    </ul>  
    <button @click="closeHistoryModal">关闭</button>  
  </div>  
</div> -->


<script>
import axios from 'axios'

export default {
  name: 'AssetManagement',
  
  data() {
    return {
      //assetData: [], // 初始化为空数组，将从后端获取

      registeredAssets: [],
      purchasedAssets: [],

      pagination: {
        total: 0,
        pages: 0,
        page: 1,
        perPage: 10
      },

      showAuthorizationModal: false,  // 控制授权弹窗显示
      showAuthorizationSuccessModal: false,
      selectedAsset: null,  // 当前选择的资产
      authorizationData: {
        targetAddress: '',  // 目标地址
        authorizationQuantity: 1,  // 默认授权数量为 1
      },


      showHistoryModal: false,
      historyData: [],
      perPageOptions: [5, 10, 15],
      showEditModal: false,
      showSuccessModal: false,
      isExpanded: false,
      editAsset: {
        assetName: '',
        assetType: '',
        description: '',
        fileHash: '',
        email: '',
        address: '',
        user_id: '', // 新增字段
        txperm: '',
        customAlgorithm: '',
        industry: '',
        canSellAsset: false,   // 是否允许出售本体
        canSellView: false,    // 是否允许出售查阅权
        canSellProcess: false, // 是否允许出售加工权

        allowTradeTime: false,
        allowTradeLocation: false,
      },
      isLoading: true,      // 新增
      showError: false,
      errorMessage: '',      // 新增
      username: '',          // 新增
      userId: '',
      isAdmin: false,        // 用于判断是否为管理员,

      dataSource: 'database', // 设置默认数据源为 'database'
      dataSourceLabel: '本地数据库', // 设置默认的数据源标签
      permissionOptions: [
        { value: "允许出售本体", label: "允许出售本体" },
        { value: "允许出售查阅权", label: "允许出售查阅权" },
        { value: "允许出售加工权", label: "允许出售加工权" }
      ],


      purchasedAssetsRaw: [],           // 所有购买的资产原始数据
purchasedAssetsPaginated: [],     // 当前页显示的数据
certificates: [],                 // 用户所有证书
certAddr: '',                     // 单个证书对应地址
       transactionStartTime: null,
      transactionEndTime: null,
      selectedRegionOptions: [],
      regionData: [
        {
          value: 'zhejiang',
          label: '浙江省',
          children: [
            {
              value: 'hangzhou',
              label: '杭州市',
              children: [
                { value: 'xihu', label: '西湖区' },
                { value: 'xiacheng', label: '下城区' }
              ]
            }
          ]
        }
      ],
      cascaderProps: {
        expandTrigger: 'hover',
        checkStrictly: false,
        emitPath: true
      },
      startTimePickerOptions: {
        selectableRange: '00:00:00 - 23:59:59'
      },
      endTimePickerOptions: {
        selectableRange: '00:00:00 - 23:59:59'
      },

     inputFields: [ 
  { key: 'm',   label: '被评估数据量 (m)',           default: 100000,   reason: '典型AI训练语料量' },
  { key: 'mc',  label: '年度数据采集总量 (Mc)',    default: 1000000,  reason: '企业全年采集量' },
  { key: 'mp',  label: '产品化数据总量 (Mp)',       default: 500000,   reason: '约占采集量50%，取中值' },
  { key: 'd2m', label: '人工数据挖掘成本 (¥/条)',  default: 0.05,     reason: '行业众包标注平均成本' },
  { key: 'd3m', label: '人工数据管理成本 (¥/条)',  default: 0.02,     reason: '清洗/存储等管理成本' },
  { key: 'rf',  label: '无风险收益率 (%)',         default: 2.5,      reason: '中国10年期国债平均收益' },
  { key: 'ra',  label: '市场平均收益率 (%)',       default: 8,        reason: '近三年主要股指年化回报' },
  { key: 'beta',label: '风险调整系数 β',           default: 1.2,      reason: '高风险数据资产波动偏高' },
  { key: 'g',   label: '经济增长率 (%)',           default: 5,        reason: '国家统计局GDP增速参考' },
  { key: 'x',   label: '数据应用范围 (行业数)',     default: 10,       reason: '跨行业应用，典型值' },
  { key: 'd',   label: '下载量 (次)',               default: 5000,    reason: '平台真实下载量示例' },
  { key: 'a',   label: '社会价值指数幂 a',         default: 0.5,      reason: '调整社会影响权重' },
  { key: 'w1',  label: '成本法权重 w1',           default: 0.4,      reason: '成本法适用性较高时设置' },
  { key: 'w2',  label: '市场法权重 w2',           default: 0.6,      reason: '市场法数据丰富时设置' }
],

params: {
  m: 100000,
  mc: 1000000,
  mp: 500000,
  d2m: 0.05,
  d3m: 0.02,
  rf: 2.5,
  ra: 8,
  beta: 1.2,
  g: 5,
  x: 10,
  d: 5000,
  a: 0.5,
  w1: 0.4,
  w2: 0.6
},

resultFields: [
  { key: '产品化成本',           label: '产品化成本' },
  { key: '市场价值(P)',         label: '市场价值 (P)' },
  { key: '总成本(Total Cost)',   label: '总成本 (Total Cost)' },
  { key: '最终估值(V)',         label: '最终估值 (V)' },
  { key: '源数据成本(Cs)',       label: '源数据成本 (Cs)' },
  { key: '社会价值(H)',         label: '潜在社会价值 (H)' },
  { key: '经济增长因子(Alpha)', label: '经济增长因子 (Alpha)' },
  { key: '质量提升成本',         label: '质量提升成本' },
  { key: '预期收益率(Yr)',       label: '预期收益率 (Yr)' }
],

valuationResult: {},
showValuationModal: false,
showValuationResultModal: false,


    }
  },
  computed: {
    /*currentPageData() {
      return this.assetData.slice(
        (this.pagination.page - 1) * this.pagination.perPage,
        this.pagination.page * this.pagination.perPage
      )
    },*/

  mergedAssets() {
    const merged = [];

    // 添加已登记资产
    this.registeredAssets.forEach(asset => {
      merged.push({
        ...asset,
        source: 'registered', // 标记来源为已登记
        // 从数据库获取的可出售权益
        canSellAsset: asset.canSellAsset,
        canSellView: asset.canSellView,
        canSellProcess: asset.canSellProcess,
      });
    });

    // 添加已购买资产
    this.purchasedAssets.forEach(asset => {
      // 检查是否已存在相同哈希的已登记资产
      const existingIndex = merged.findIndex(a => a.fileHash === asset.fileHash);

      if (existingIndex >= 0) {
        // 如果已存在相同资产，则在原已登记资产上再添加已购买的资产信息
        const registeredAsset = merged[existingIndex];
        merged.push({
          ...registeredAsset,
          source: 'purchased', // 标记来源为已购买
          // 使用购买的权益覆盖可出售权益
          canSellAsset: asset.quality.includes('所有') ? 1 : 0, // 使用已购买的权益值
          canSellView: asset.quality.includes('查阅') ? 1 : 0,
          canSellProcess: asset.quality.includes('加工') ? 1 : 0,
        });
      } else {
        // 如果没有找到已登记资产，直接将已购买资产添加到列表
        merged.push({
          ...asset,
          source: 'purchased', // 标记为已购买
          // 使用已购买的权益值作为可出售权益
          canSellAsset: asset.quality.includes('所有') ? 1 : 0,
          canSellView: asset.quality.includes('查阅') ? 1 : 0,
          canSellProcess: asset.quality.includes('加工') ? 1 : 0,
        });
      }
    });

    return merged;
  },

  // 当前页数据
  currentPageData() {
    const start = (this.pagination.page - 1) * this.pagination.perPage;
    const end = this.pagination.page * this.pagination.perPage;
    return this.mergedAssets.slice(start, end);
  }
  
 },


  methods: {

    openValuationModal(asset) {
      this.selectedAssetForValuation = asset;
      this.showValuationModal = true;
    }
    ,
   async submitValuation() {
  const raw = JSON.parse(JSON.stringify(this.params));

  const payload = {
    ...raw,
    rf: raw.rf / 100,
    ra: raw.ra / 100,
    g: raw.g / 100
  };

  try {
    const response = await axios.post('http://10.112.47.214:8848/pre/EvaluateValue', payload);
    if (response.data.code === 0) {
      this.valuationResult = Object.keys(response.data.data).reduce((acc, key) => {
        acc[key] = parseFloat(response.data.data[key]).toFixed(2);
        return acc;
      }, {});
      this.showValuationResultModal = true;
      this.showValuationModal = false; // 关闭输入弹窗
    } else {
      this.$message.error(response.data.message || '估值计算失败');
    }
  } catch (error) {
    console.error('估值计算请求失败', error);
    this.$message.error('网络请求失败');
  }
},

closeValuationModal() {
  this.showValuationModal = false;
},

closeValuationResultModal() {
  this.showValuationResultModal = false;
},

   
    validateTimeRange() {
      if (this.transactionStartTime && this.transactionEndTime) {
        if (this.transactionStartTime >= this.transactionEndTime) {
          this.$message.error('结束时间必须大于开始时间');
        }
      }
    },
    handleRegionChange(value) {
      if (value.length !== 3) {
        this.$message.warning('请完整选择省、市、区');
        return;
      }
      console.log('交易地点已选择:', value);

      // 进行动态证书设置
      this.setDynamicCert()
        .then(isDynamicCertSet => {
          if (!isDynamicCertSet) {
            this.$message.error('动态证书配置失败，无法继续操作');
            return;
          }

          // 处理交易地点
          const transactionLocation = value.join('-');
          this.setTransactionLocation(transactionLocation);
        })
        .catch(error => {
          console.error('动态证书设置失败:', error);
          this.$message.error('动态证书设置失败，请稍后重试');
        });
    },
    async setDynamicCert() {
      try {
        const response = await axios.post('http://10.112.47.214:8848/pre/DynamicCertConfig', {
          clientName: 'client1',
          orgName: 'wx-org1.chainmaker.org'
        });
        return response.status === 200;
      } catch (error) {
        console.error('动态证书设置错误:', error);
        return false;
      }
    },
    async setTransactionLocation(location) {
      try {
        const response = await axios.post('http://10.112.47.214:8848/pre/SetAllowedLocations', {
          allowedLocations: [location]
        });
        if (response.status === 200 && response.data.code === 0) {
          this.$message.success('交易地点设置成功');
        } else {
          this.$message.error('设置交易地点失败');
        }
      } catch (error) {
        console.error('设置交易地点失败:', error);
        this.$message.error('请求失败，请稍后再试');
      }
    },



    isIndivisible(industry) {
      const indivisibleIndustries = ['DL', 'TZ', 'JT', 'YL', 'ZX', 'JR'];
      return indivisibleIndustries.includes(industry);
    },

    handleDataSourceChange() {
      this.isLoading = true;
      this.errorMessage = '';
      this.assetData = []; // 清空当前数据

      if (this.dataSource === 'database') {
        this.fetchAssetData(); // 调用获取数据库数据的函数
      } else if (this.dataSource === 'buy') {
        this.fetchPurchasedAssets();
      }
    }

    ,
    toggleExpand(item) {
      item.isExpanded = !item.isExpanded; // 切换当前项的展开状态
    },
    shortenHash(hash) {
      return hash.length > 10 ? hash.substring(0, 10) : hash; // 如果哈希的长度超过10，显示前10个字符
    },
    //////////////////////////////////////////////////////////
 fetchUserId() {
  const token = localStorage.getItem('token');
  console.log('Token:', token); // 输出 token
  if (token) {
    try {
      const payload = this.parseJwt(token);
      console.log('解析后的用户信息:', payload); // 确保 token 解析成功
      this.username = decodeURIComponent(payload.username); // 获取并设置用户名
      console.log('当前登录用户名:', this.username);

      // 请求用户ID
      axios.post('http://10.112.47.214:3000/api/get-user-id', { username: this.username })
        .then(response => {
          if (response.status === 200 && response.data.id) {
            this.userId = response.data.id.toString(); // 确保 userId 转为字符串
            console.log('获取的用户ID:', this.userId);

            // 获取资产数据
            this.fetchAllAssets();
          } else {
            console.error('获取用户ID失败:', response.data);
            this.errorMessage = '获取用户ID失败，请稍后重试。';
          }
        })
        .catch(error => {
          console.error('请求用户ID时发生错误:', error);
          this.errorMessage = '获取用户ID失败，服务器不可用。';
        });
    } catch (error) {
      console.error('解析 token 出错:', error);
    }
  } else {
    console.error('Token 不存在，请检查登录状态');
  }
},


    handleAuthorization(item) {
      if (item.isProxied === 1) {
        this.selectedAsset = item;  // 保存当前资产信息
        this.showAuthorizationModal = true; // 显示授权弹窗
      }
    },

    // 关闭授权弹窗
    closeAuthorizationModal() {
      this.showAuthorizationModal = false;
    },
    cancelAuthorization() {
      this.showAuthorizationModal = false;  // 关闭授权弹窗
    },
    closeAuthorizationSuccessModal() {
      this.showAuthorizationSuccessModal = false; // 关闭授权成功弹窗
    },


    // 执行授权操作
    // 前端调用授权的API
    /*confirmAuthorization() {
      const payload = {
        fileHash: this.selectedAsset.fileHash,   // 当前选中的资产哈希
        agent_addr: this.authorizationData.targetAddress,  // 用户输入的目标地址
      };

      axios.post('http://10.112.47.214:3000/api/authorize', payload)
        .then(response => {
          console.log(response.data.message);  // 成功消息
          this.showAuthorizationSuccessModal = true;

          this.closeAuthorizationModal();  // 关闭授权弹窗
        })
        .catch(error => {
          console.error('授权失败:', error);
          this.errorMessage = '授权失败，请稍后再试。';
        });
    },*/

    getSellPermissions(item) {
  const rights = [];
  if (item.canSellAsset === 1 || item.canSellAsset === '1') {
    rights.push('所有');
  }
  if (item.canSellView === 1 || item.canSellView === '1') {
    rights.push('查阅');
  }
  if (item.canSellProcess === 1 || item.canSellProcess === '1') {
    rights.push('加工');
  }
  return rights.length > 0 ? rights.join('、') : '无'
},

async fetchCertificates() {
  if (!this.userId) {
    console.error('用户ID缺失，无法获取证书');
    this.errorMessage = '用户ID缺失，请重新登录。';
    return; // 如果没有 userId，停止执行
  }
  try {
    // 同时请求两类证书（不传 org 字段）
    const [org1Res, org2Res] = await Promise.all([
      axios.post('http://10.112.47.214:3000/api/get-certificates', {
        userId: this.userId
      }),
      axios.post('http://10.112.47.214:3000/api/get-certificates2', {
        userId: this.userId
      })
    ]);

    // 标注 org 字段为完整形式
    const org1Certs = org1Res.data.certificates?.map(cert => ({
      name: cert.cert,
      org: 'wx-org1.chainmaker.org'
    })) || [];

    const org2Certs = org2Res.data.certificates?.map(cert => ({
      name: cert.cert,
      org: 'wx-org2.chainmaker.org'
    })) || [];

    this.certificates = [...org1Certs, ...org2Certs];

    console.log('✅ 所有证书列表:', this.certificates);
  } catch (error) {
    console.error('❌ 获取证书失败:', error);
    this.certificates = [];
  }
},


async getCertAddr(certObj) {
  try {
    const { name, org } = certObj;

    const certPath = `/home/super/r/GoSDK/crypto-config/${org}/user/${name}/${name}.sign.crt`;

    const response = await axios.post('http://10.112.47.214:9092/cert-to-addr', {
      cert_path: certPath
    });
    console.log("证书地址请求响应:", response);  // 打印响应

    if (response.status === 200 && response.data.ethereum.address) {
      return response.data.ethereum.address;
    } else {
      console.error('❌ 获取地址失败:', response.data);
      throw new Error('证书地址获取失败');
    }
  } catch (error) {
    console.error('❌ 请求地址失败:', error);
    throw new Error('请求证书地址失败');
  }
},

  async fetchAllAssets() {
      try {
        this.isLoading = true;
        // 并行获取已登记和已购买资产
        await Promise.all([
          this.fetchAssetData(),
          this.fetchPurchasedAssets()
        ]);
      } catch (error) {
        console.error('获取资产失败:', error);
      } finally {
        this.isLoading = false;
        this.setPagination(); 
      }
    },

async fetchPurchasedAssets() {
  try {
    await this.fetchCertificates();
    const addressPromises = this.certificates.map(cert => this.getCertAddr(cert));
    const addresses = await Promise.all(addressPromises);
    console.log("✅ 转换后的地址列表:", addresses);

    const response = await axios.post('http://10.112.47.214:3000/api/get-purchased-assets', {
      addresses: addresses
    });

    if (response.status === 200) {
      const rawAssets = response.data.assets || [];
      console.log("📦 后端返回资产数据:", rawAssets);

      this.purchasedAssets = rawAssets.filter(item => item.allow_resale === 1).map(item => {
        const mapped = {
          id: item.file_hash,
          assetName: item.asset_name,
          assetType: item.asset_type,
          description: item.description,
          fileHash: item.file_hash,
          email: item.email,
          address: item.address,
          industry: item.industry,
          algorithm: item.algorithm,
          userId: item.user_id,
          txperm: item.txperm,
          isProxied: item.is_proxied,
          canSellAsset: item.can_sell_asset,
          canSellView: item.can_sell_view,
          canSellProcess: item.can_sell_process,
          quality: item.quality,  // 👈 你关心的字段
          //quantity: item.number,
          isExpanded: false
        };
        console.log("🧩 映射后资产对象:", mapped);  // ✅ 每条打印出来
        return mapped;
      });

      console.log("✅ 最终数组:", this.purchasedAssets); // ✅ 确认结果数组中包含 quality
      this.setPagination();
    } else {
      console.error('❌ 获取购买资产失败:', response);
    }
  } catch (error) {
    console.error('❌ 获取用户购买资产信息失败:', error);
  } finally {
    this.isLoading = false;
  }
},

updatePurchasedAssetsPagination() {
  this.pagination.total = this.purchasedAssetsRaw.length;
  this.pagination.pages = Math.ceil(this.pagination.total / this.pagination.perPage);
  this.assetData = this.purchasedAssetsRaw.slice(
    (this.pagination.page - 1) * this.pagination.perPage,
    this.pagination.page * this.pagination.perPage
  );
},

    async getOwnerOfAsset(tokenId) {
    try {
      const response = await axios.post('http://10.112.47.214:8848/pre/OwnerOf', {
        tokenId: tokenId
      });

      if (response.status === 200 && response.data.code === 0) {
        return response.data.result; // 返回资产的拥有者
      } else {
        console.error('获取资产拥有者失败:', response.data.message);
        throw new Error('获取资产拥有者失败');
      }
    } catch (error) {
      console.error('调用 OwnerOf 方法失败:', error);
      throw new Error('调用 OwnerOf 方法失败');
    }
  },

    /*async confirmAuthorization() {
      // 校验表单数据
      if (!this.authorizationData.targetAddress || this.authorizationData.authorizationQuantity <= 0) {
        this.showError = true;
        return;
      }

      const payload = {
        to: this.authorizationData.targetAddress,
        amount: this.authorizationData.authorizationQuantity.toString(),
      };

      // 如果是可分割资产，调用 En-Approve 接口
      if (!this.isIndivisible(this.selectedAsset.industry)) {
        try {
          console.log("传给后端的参数为", payload);
          this.isLoading = true;
          const response = await axios.post('http://localhost:8848/pre/En-Approve', payload);
          if (response.status === 200 && response.data.code === 0) {
            this.showAuthorizationSuccessModal = true;
          } else {
            this.showError = true;
            console.error('授权失败:', response.data.message);
          }
        } catch (error) {
          console.error('授权接口调用失败:', error);
          this.showError = true;
        } finally {
          this.isLoading = false;
          this.showAuthorizationModal = false;
        }
      } else {
        console.log("不可分割资产，尚未实现该部分逻辑");
        // 这里可以处理不可分割资产的授权逻辑，调用 SetApproval 接口等
      }
    },*/
    // 授权操作
  async confirmAuthorization() {
    if (this.selectedAsset && this.authorizationData.targetAddress) {
      const asset = this.selectedAsset;
      let owner;

      // 获取资产的拥有者
      try {
        owner = await this.getOwnerOfAsset(asset.fileHash); // 获取资产拥有者
      } catch (error) {
        this.errorMessage = '获取资产拥有者失败，请稍后再试。';
        return;
      }

      // 判断资产是可分割的还是不可分割的
      let authorizationQuantity = this.isIndivisible(asset.industry) ? 1 : this.authorizationData.authorizationQuantity;

      // 构建请求参数
      const payload = this.isIndivisible(asset.industry)
        ? {
            owner: owner, // 资产拥有者
            to: this.authorizationData.targetAddress, // 被授权地址
            tokenId: asset.fileHash,  // 资产的 tokenId
            isApproval: 'true',  // 授权为 true
          }
        : {
            to: this.authorizationData.targetAddress, // 目标地址
            amount: authorizationQuantity.toString(), // 授权数量
          };

      // 判断资产是可分割的还是不可分割的，选择正确的调用接口
      const apiUrl = this.isIndivisible(asset.industry)
        ? 'http://10.112.47.214:8848/pre/SetApproval' // 不可分割资产
        : 'http://10.112.47.214:8848/pre/En-Approve'; // 可分割资产

      try {
        const response = await axios.post(apiUrl, payload);

        if (response.status === 200 && response.data.code === 0) {
          console.log('授权成功:', response);
          this.showAuthorizationSuccessModal = true; // 显示授权成功弹窗
          this.closeAuthorizationModal(); // 关闭授权弹窗
        } else {
          this.errorMessage = '授权失败，错误信息: ' + response.data.message;
        }
      } catch (error) {
        console.error('授权失败:', error);
        this.errorMessage = '授权失败，请稍后再试。';
      }
    } else {
      this.errorMessage = '请填写所有必填字段';
    }
  },

    //////////////////////////////////////////////////////////
    fetchAssetDataFromFisco() {
      this.isLoading = true;
      const assetHash = 'KEY-111'; // 示例哈希值
      axios.get(`http://10.129.186.227:8080/retrieve?key=${assetHash}`)
        .then(response => {
          this.assetData = response.data;
        })
        .catch(error => {
          // 捕获并处理错误，设置自定义的错误消息
          console.error('获取 FISCO 链数据失败:', error);
          this.errorMessage = '获取 FISCO 链数据失败，无法连接到服务器';
        })
        .finally(() => {
          this.isLoading = false;
        });
    },
    //////////////////////////////////////////////////////////

    fetchAssetDataFromChangan() {
      this.isLoading = true;
      axios.post('http://10.112.47.214:8848/pre/QueryAsset')
        .then(response => {
          console.log('长安链返回原始数据:', response.data);
          const rawAssets = response.data.result;
          if (!rawAssets || rawAssets.length === 0) {
            throw new Error('长安链数据缺少 result 字段或 result 为空');
          }
          const groupedAssets = this.groupAssets(rawAssets);
          this.filterAndSetAssetData(groupedAssets);
        })
        .catch(error => {
          console.error('获取长安链数据失败:', error);
          this.errorMessage = '获取长安链数据失败，无法连接到服务器';
        })
        .finally(() => {
          this.isLoading = false;
        });
    },

    groupAssets(assets) {
      return assets.reduce((acc, item) => {
        const key = item.filehash || item.assetID;
        if (!acc[key] || item.astsecl > acc[key].astsecl) {
          acc[key] = item;
        }
        return acc;
      }, {});
    },

    filterAndSetAssetData(groupedAssets) {
      this.assetData = Object.values(groupedAssets).filter(item => {
        // 过滤掉 fileHash 包含 'no_shengcheng' 的资产
        if (item.filehash && item.filehash.includes('no_shengcheng')) {
          231
          return false;
        }

        console.log('检查长安链资产 item.userID:', item.userID, '当前用户 userId:', this.userId, '当前领域：', item.industry);
        return this.isAdmin || item.userID?.toString() === this.userId?.toString();
      }).map(item => ({
        id: item.assetID,
        assetName: item.assetName || '未命名资产',
        assetType: item.astsecl || '未知类型',
        description: item.description || '无描述',
        fileHash: item.filehash || '无哈希值',
        email: item.email || '无邮箱',
        address: item.address || '无地址',
        algorithm: item.algorithm || '未知算法',
        userId: item.userID || '0',
        txperm: item.txperm || 1,
        isExpanded: false
      }));
      this.setPagination();
    }
    ,

   /* setPagination() {
      this.pagination.total = this.assetData.length;
      this.pagination.pages = Math.ceil(this.pagination.total / this.pagination.perPage);
    }

    ,*/

    //////////////////////////////////////////////////////////
    // 获取资产数据的方法
    fetchAssetData() {
      // 判断是否为管理员
      if (this.username === 'rrrao' || this.username === 'liu') {
        this.isAdmin = true;
      } else {
        this.isAdmin = false;
      }
      // 获取资产数据
      axios.get(`http://10.112.47.214:3000/api/get-asset2`)
        .then(response => {
          this.isLoading = true;
          const groupedAssets = response.data.reduce((acc, item) => {
            const key = item.file_hash;
            if (!acc[key] || item.id > acc[key].id) {
              acc[key] = item; // 更新为最新版本
            }
            return acc;
          }, {});

          // 根据是否为管理员来过滤资产
          this.registeredAssets = Object.values(groupedAssets).filter(item => {
            // 添加日志，检查 item.user_id 和 this.userId 的值
            console.log('检查资产 item.user_id:', item.user_id, '当前用户 userId:', this.userId);
            // 如果是管理员，显示所有资产，否则只显示当前用户的资产
            const isValidAsset = this.isAdmin || item.user_id.toString() === this.userId;
            // 过滤掉包含 'no_shengcheng' 的哈希值
            return isValidAsset && !item.file_hash.includes('未生成哈希值') && !item.file_hash.includes('no_shengcheng');
          }).map(item => ({
            id: item.id,
            assetName: item.asset_name,
            assetType: item.asset_type,
            description: item.description,
            fileHash: item.file_hash,
            email: item.email,
            address: item.address,
            industry: item.industry,
            algorithm: item.algorithm,
            userId: item.user_id,
            txperm: item.txperm,
            isProxied: item.is_proxied, // 这里加上 is_proxied 字段
            canSellAsset: item.can_sell_asset,
            canSellView: item.can_sell_view,
            canSellProcess: item.can_sell_process,
            number: item.number,
            isExpanded: false // 新增字段用于控制展开状态
          }));

         /* this.pagination.total = this.assetData.length;
          this.pagination.pages = Math.ceil(this.pagination.total / this.pagination.perPage);*/
           this.setPagination();
        })
        .catch(error => {
          console.error('获取资产数据失败:', error);
          this.errorMessage = '获取资产数据失败，请稍后再试。';
        })
        .finally(() => {
          this.isLoading = false;
        });
    },

    formatRemarks(email, address) {
      return `邮箱: ${email}, 地址: ${address}`;
    },
    /*
    prevPage() {
      if (this.pagination.page > 1) {
        this.pagination.page--;
        this.fetchAssetData();
      }
    },
    nextPage() {
      if (this.pagination.page < this.pagination.pages) {
        this.pagination.page++;
        this.fetchAssetData();
      }
    },
    goToPage(page) {
      this.pagination.page = page;
      this.fetchAssetData();
    },
    updatePages() {
      this.pagination.pages = Math.ceil(this.pagination.total / this.pagination.perPage);
      if (this.pagination.page > this.pagination.pages) {
        this.pagination.page = this.pagination.pages;
      }
      this.fetchAssetData();
    },*/


    
  // 保持原有方法名称不变
  setPagination() {
    this.pagination.total = this.mergedAssets.length;
    this.pagination.pages = Math.ceil(this.pagination.total / this.pagination.perPage);
    if (this.pagination.page > this.pagination.pages && this.pagination.pages > 0) {
      this.pagination.page = this.pagination.pages;
    }
  },

  // 保持原有分页方法不变
  prevPage() {
    if (this.pagination.page > 1) {
      this.pagination.page--;
    }
  },
  
  nextPage() {
    if (this.pagination.page < this.pagination.pages) {
      this.pagination.page++;
    }
  },
  
  goToPage(page) {
    this.pagination.page = page;
  },
  
  updatePages() {
    this.pagination.pages = Math.ceil(this.pagination.total / this.pagination.perPage);
    if (this.pagination.page > this.pagination.pages) {
      this.pagination.page = this.pagination.pages;
    }
  },
  
    openEditModal(asset) {
      this.editAsset = { ...asset };
      this.showEditModal = true;
    },
    closeEditModal() {
      this.showEditModal = false;
    },

    async confirmEdit() {
  this.isLoading = true;
  this.errorMessage = '';

  // 1. 校验交易时间
  if (!this.transactionStartTime || !this.transactionEndTime) {
    this.$message.error('请填写完整的交易时间');
    this.isLoading = false; // 设置loading为false
    return;
  }

  // 格式化交易时间为标准时间戳
  const startDateTimeString = `${new Date().toISOString().split('T')[0]} ${this.transactionStartTime}`;
  const endDateTimeString = `${new Date().toISOString().split('T')[0]} ${this.transactionEndTime}`;

  const startTime = new Date(startDateTimeString);
  const endTime = new Date(endDateTimeString);

  const startTimeStamp = startTime.getTime();
  const endTimeStamp = endTime.getTime();

  if (isNaN(startTime) || isNaN(endTime)) {
    this.$message.error('请输入有效的开始时间和结束时间');
    this.isLoading = false;
    return;
  }

  if (startTimeStamp >= endTimeStamp) {
    this.$message.error('结束时间必须大于开始时间');
    this.isLoading = false;
    return;
  }

  console.log('开始时间戳:', startTimeStamp);
  console.log('结束时间戳:', endTimeStamp);

  // 2. 调用后端接口保存交易时间
  try {
    const response = await axios.post('http://10.112.47.214:8848/pre/SetTradingTime', {
      startTime: startTimeStamp,
      endTime: endTimeStamp
    });

    if (response.status === 200 && response.data.code === 0) {
      this.$message.success('交易时间设置成功');
    } else {
      this.$message.error('交易时间设置失败');
      this.isLoading = false;
      return;
    }
  } catch (error) {
    console.error('设置交易时间失败:', error);
    this.$message.error('设置交易时间失败，请稍后再试');
    this.isLoading = false;
    return;
  }

  // 3. 根据数据源选择不同的处理方式
  try {
    if (this.dataSource === 'database') {
      await this.confirmEditDatabase(); // 更新数据库
    } else if (this.dataSource === 'changan') {
      await this.confirmEditChain(); // 调用智能合约
    }
  } catch (error) {
    this.isLoading = false;
    this.errorMessage = '操作失败，请稍后再试。';
    console.error('操作失败:', error);
  } finally {
    this.isLoading = false;
  }
},


    async confirmEditDatabase() {
      this.isLoading = true;
      this.errorMessage = ''
       
    
      const payload = {
        assetName: this.editAsset.assetName,
        assetType: this.editAsset.assetType,
        description: this.editAsset.description,
        email: this.editAsset.email,
        address: this.editAsset.address,
        userId: this.editAsset.userId,
        txperm: this.editAsset.txperm,
        can_sell_asset: this.editAsset.canSellAsset ? 1 : 0,   // 选中则传 1，未选中传 0
        can_sell_view: this.editAsset.canSellView ? 1 : 0,
        can_sell_process: this.editAsset.canSellProcess ? 1 : 0,
        fileHash: this.editAsset.fileHash,  // 确保哈希值不变
      };
      console.log('参数', payload);
      axios.post('http://10.112.47.214:3000/api/update-asset', payload)
        .then(response => {
          if (response.status === 200) {
            this.showSuccessModal = true;
            this.closeEditModal();
          } else {
            this.errorMessage = '更新资产失败，请稍后再试。';
          }
        })
        .catch(error => {
          console.error('更新资产失败:', error);
          this.errorMessage = '更新资产失败，请稍后再试。';
        })
        .finally(() => {
          this.isLoading = false;
        });
    },


    async confirmEditChain() {
      this.isLoading = true;
      this.errorMessage = '';
      
      // 构建请求体
      const payload = {
        assetName: this.editAsset.assetName,
        assetType: this.editAsset.assetType,
        txperm: '2',
        email: this.editAsset.email,
        address: this.editAsset.address,
        description: this.editAsset.description,
        algorithm: this.editAsset.algorithm,
        customAlgorithm: this.editAsset.customAlgorithm,
        fileHash: this.editAsset.fileHash, // 哈希值保持不变
        industry: this.editAsset.industry,
        user_id: String(this.editAsset.user_id), // 强制转换为字符串
      };

      console.log('请求体:', payload);

      try {
        const response = await axios.post('http://10.112.47.214:8848/pre/IssueAsset', payload, {
          headers: {
            'Content-Type': 'application/json',
          },
        });

        console.log("调用长安链返回：", response.data);

        if (response.status === 200 && response.data.code === 0) {
          this.showSuccessModal = true;
          this.closeEditModal();
          this.chainMakerSuccess = true;
          this.blockchainResponseData = response; // 直接存储返回数据
          return response.data; // 返回成功响应
        } else {
          this.chainMakerSuccess = false;
          this.blockchainResponseData = response.data; // 存储失败的返回数据
          this.chainMakerErrorMessage = `链调用失败，错误码：${response.data.code}, 错误信息：${response.data.message}`;
          this.errorMessage = '更新资产失败，请稍后再试。';
          return response.data; // 返回失败响应
        }
      } catch (error) {
        this.chainMakerSuccess = false;
        // 处理错误返回
        if (error.response) {
          this.blockchainResponseData = {
            code: error.response.status,
            message: error.response.data?.message || error.message,
            data: null,
            result: null,
          };
        } else {
          this.blockchainResponseData = {
            code: 500,
            message: error.message,
            data: null,
            result: null,
          };
        }
        this.chainMakerErrorMessage = `链调用失败，错误信息：${this.blockchainResponseData.message}`;
        this.errorMessage = '更新资产失败，请稍后再试。';
        return this.blockchainResponseData; // 返回构造的错误数据
      } finally {
        this.isLoading = false;
      }
    },




    closeSuccessModal() {
      this.showSuccessModal = false;
      location.reload(); // 刷新整个页面
    },
    parseJwt(token) {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    }
  },
  mounted() {

    this.fetchUserId();

  }
}
</script>


<style scoped>

.nowrap {
  white-space: nowrap;
}

/* 修改按钮容器的样式，使按钮之间有间距 */
.button-container {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 20px;
}

/* 按钮的基础样式 */
.button-container button {
  padding: 10px 20px;
  font-size: 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

/* 确认按钮样式 */
.button-container .confirm-button {
  background-color: #007bff;
  color: white;
}

.button-container .confirm-button:hover {
  background-color: #0056b3;
}

/* 取消按钮样式 */
.button-container .cancel-button {
  background-color: #f5f6fa;
  color: #333;
  border: 1px solid #ddd;
}

.button-container .cancel-button:hover {
  background-color: #e2e6ea;
}

.edit-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
  pointer-events: none;
}

.data-source-container {
  display: flex;
  align-items: center;
}

.data-source-container span {
  margin-right: 5px;
}

body {
  background-color: #F5F6FA;
  margin: 0;
  font-family: Arial, sans-serif;
}

.asset-management {
  width: 100%;
  min-height: 100vh;
  background: #F5F6FA;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.main-content {
  display: flex;
  flex: 1;
  background: #F5F6FA;
  overflow-y: auto;
}

.content {
  flex: 1;
  padding: 20px;
  background: #F5F6FA;
}

.title {
  margin: 0;
  padding: 10px 0;
  text-align: left;
  padding-left: 30px;
  font-size: 24px;
  color: #333;
}

.asset-container {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-top: 20px;
  margin-left: 20px;
  margin-right: 20px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.info-text {
  display: flex;
  align-items: center;
}

.info-icon {
  width: 20px;
  height: 20px;
  margin-right: 10px;
}

/* 样式化表格整体 */
.styled-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 15px;
  color: #333;
}

/* 表头样式 */
.styled-table thead tr {
  background-color: #f8f9fa;
  border-bottom: 2px solid #dee2e6;
  font-weight: bold;
}

/* 单元格的基础样式 */
.styled-table th,
.styled-table td {
  padding: 12px 15px;
  text-align: center;
}

/* 奇偶行交替颜色 */
.styled-table tbody tr:nth-of-type(odd) {
  background-color: #f9f9f9;
}

.styled-table tbody tr:nth-of-type(even) {
  background-color: #ffffff;
}

/* 行悬停效果 */
.table-hover-row tbody tr:hover {
  background-color: #e9ecef;
  cursor: pointer;
  transition: background-color 0.3s;
}

/* 状态颜色 */
.green-text {
  color: #28a745;
}

.gray-text {
  color: #6c757d;
}

.yellow-text {
  color: #ffc107;
}

.red-text {
  color: #dc3545;
}

/* 编辑按钮样式 */
.edit-button {
  background-color: #007bff;
  color: #fff;
  border: none;
  padding: 5px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.edit-button:hover {
  background-color: #0056b3;
}

/* 调整分页器样式 */
.pagination-controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
}

.pagination-controls button,
.pagination-controls span {
  padding: 5px 10px;
  font-size: 14px;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  background-color: #f8f9fa;
  cursor: pointer;
}

.pagination-controls .active {
  background-color: #007bff;
  color: white;
}

.pagination-controls button:hover:not(:disabled) {
  background-color: #e2e6ea;
}

/* 表头字体加粗 */
.styled-table thead th {
  font-weight: bold;
}

/* Modal Styles */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-content {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  width: 600px;
  max-width: 90%;
  text-align: center;
}

.wide-modal {
  width: 600px;
}

.modal-content h3 {
  margin-top: 0;
  display: flex;
  align-items: center;
}

.info-icon-modal {
  width: 20px;
  height: 20px;
  margin-right: 10px;
}

.form-row {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-bottom: 15px;
  width: 100%;
}

.form-group {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  width: 100%;
}

.form-group label {
  margin-right: 10px;
  white-space: nowrap;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 10px;
  font-size: 14px;
  border: 1px solid #ddd;
  border-radius: 4px;
  min-width: 200px;
  max-width: 100%;
  box-sizing: border-box;
}

/* 调整textarea以自适应内容*/
.form-group textarea {
  resize: vertical;
  min-height: 50px;
}

.buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  width: 100%;
  flex-direction: row;
}

.buttons button {
  padding: 10px 20px;
  font-size: 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.buttons button[type="button"] {
  background-color: #f5f6fa;
  color: #333;
}

.buttons button[type="submit"] {
  background-color: #007bff;
  color: white;
}

.centered-button {
  display: flex;
  justify-content: center;
  width: 100%;
}

.modal-content.wide-modal2 {
  width: 300px;
  padding: 10px;
}

.centered-button button {
  padding: 10px 20px;
  font-size: 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  background-color: #007bff;
  color: white;
  margin-top: 20px;
}

.loading {
  text-align: center;
  padding: 20px;
  font-size: 16px;
  color: #666;
}

.error-message {
  color: red;
  text-align: center;
  margin-bottom: 10px;
}

.edit-label {
  float: left;
  width: 80px;
  text-align: left;
}

.version-info {
  margin-left: 90px;
}

.version-list {
  max-height: 300px;
  overflow-y: auto;
  margin: 0;
  padding: 0;
}

.version-list li {
  list-style-type: none;
  padding: 10px 0;
}

.red-text {
  color: red;
}

.green-text {
  color: green;
}

.yellow-text {
  color: rgb(191, 191, 8);
}

.gray-text {
  color: gray;
}

.hash-display {
  cursor: pointer;
  color: #007bff;
}

.hash-display .collapse {
  cursor: pointer;
  color: #007bff;
}

.form-row {
  display: flex;
  justify-content: space-between; /* 让元素排列在同一行 */
  gap: 20px; /* 可选：设置两个输入框之间的间距 */
}

.form-group {
  flex: 1;
}

.form-group label {
  margin-bottom: 0;
  margin-right: 10px;
  white-space: nowrap;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 10px;
  font-size: 14px;
}

.spinner {
  display: inline-block;
  width: 50px;
  height: 50px;
  border: 5px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  border-top-color: #007bff;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-container {
  position: absolute;
  top: 50%;
  left: 57.4%;
  transform: translate(-50%, -50%);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10;
}

.content {
  position: relative;
}
</style>