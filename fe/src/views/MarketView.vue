<template>
  <div class="market">    
    <div class="main-content">
      <div class="content">
        <h2 class="title">交易市场</h2>

        <!-- 搜索栏 -->
        <div class="search-section">
          <div class="search-input-container">
            <span class="search-icon"><img src="@/assets/car_search_icon2.png" alt="" style="width: 35px;  height: 35px;"></span>
            <input v-model="searchTerm" placeholder="通过名称搜索" />
          </div>
          <div class="button-container">
            <button @click="searchAssets" class="search-button">搜索</button>
            <button v-if="isSearching" @click="clearSearch" class="clear-button">清除搜索</button>
          </div>
        </div>

        <!-- 购物车按钮 -->
        <div class="cart-button-container">
          <button class="cart-button" @click="showCartModal = !showCartModal">
            🛒 <!-- 购物车图标 -->
          </button>
        </div>
 
        <!-- 筛选按钮 -->
        <div class="filter-buttons">
          <el-button
            v-for="category in categories"
            :key="category.value"
            type="primary"
            plain
            class="filter-button"
            @click="filterByCategory(category.value)"
            :class="{ active: selectedCategory === category.value }"
          >
            {{ category.label }}
          </el-button>
        </div>

        <!-- 资产展示区域 -->
        <div class="assets-grid">
          <template v-if="isSearching && searchResults.length">
              <div 
      class="asset-item" 
      v-for="(asset, index) in searchResults" 
      :key="asset.file_hash + '-' + index" 
      @click="selectAsset(asset)"
    >
              <div class="image-container">
                <img :src="`data:image/jpeg;base64,${asset.picture}`" alt="资产图片" />
              </div>
              <div class="asset-info">
                <p>{{ asset.asset_name }}</p>
                <p><strong>领域:</strong> {{ industryMap[asset.industry] }}</p>
                <p><strong>价格:</strong>{{ asset.price || 100 }} ETH</p>
                <p><strong>哈希值:</strong> {{ truncateHash(asset.file_hash) }}</p>
              </div>
            </div>
          </template>

          <template v-else>
             <div 
      class="asset-item" 
      v-for="(asset, index) in paginatedAssets" 
      :key="asset.file_hash + '-' + index" 
      @click="selectAsset(asset)"
    >
              <div class="image-container">
                <img :src="`data:image/jpeg;base64,${asset.picture}`" alt="资产图片" />
              </div>
              <div class="asset-info">
                <p>{{ asset.asset_name }}</p>
                <p><strong>领域:</strong> {{ industryMap[asset.industry] }}</p>
                <p><strong>价格:</strong>{{ asset.price || 100 }} ETH</p>
                <p><strong>哈希值:</strong> {{ truncateHash(asset.file_hash) }}</p>
              </div>
            </div>
          </template>
        </div>

        <!-- 加载动画 -->
        <div v-if="isLoading" class="loading-container">
          <div class="spinner" :style="{ borderTopColor: spinnerColor }"></div>
        </div>

        <div class="pagination-container">
          <el-pagination background layout="prev, pager, next" :total="totalAssets" :page-size="itemsPerPage" @current-change="handlePageChange" />
        </div>

        <!-- 资产详细信息弹窗 -->
        <div v-if="selectedAsset" class="modal" @click.self="closeModal">
          <div class="modal-content">
            <img :src="`data:image/jpeg;base64,${selectedAsset.picture}`" alt="Asset Image" class="modal-image" />
            <h2>{{ selectedAsset.asset_name }}</h2>
            <p>拥有方: {{ selectedAsset.user_id }}</p>
            <p>描述: {{ selectedAsset.description }}</p>
            <p>价格: {{ selectedAsset.price || 100 }} ETH</p>
            <p>安全等级: {{ selectedAsset.asset_type }}级</p>
            <div class="modal-buttons">
              <button class="buy-button" @click="openPurchaseModal">购买</button>
              <button class="close-button" @click="closeModal">关闭</button>
            </div>
          </div>
        </div>

        <!-- 购买确认弹窗 -->
        <div v-if="showPurchaseModal" class="modal" @click.self="closePurchaseModal">
          <div class="modal-content">
            <h2>确认购买资产</h2>
            <div class="asset-info">
              <h3>{{ selectedAsset.asset_name }}</h3>
              <p><strong>价格:</strong> {{ selectedAsset.price || 100 }} ETH</p>
            </div>
            <div class="payment-info">
              <p><strong>您的余额:</strong> {{ userBalance }} ETH</p>
              <p><strong>需要支付:</strong> {{ selectedAsset.price || 100 }} ETH</p>
              <p v-if="insufficientBalance" style="color: red;">余额不足，无法完成购买。</p>
            </div>
            <div class="modal-buttons">
              <button class="buy-button" @click="confirmPurchase" :disabled="insufficientBalance">确认购买</button>
              <button class="close-button" @click="closePurchaseModal">取消</button>
            </div>
          </div>
        </div>

        <!-- 购买成功提示 -->
        <div v-if="purchaseSuccess" class="modal">
          <div class="modal-content">
            <h2>购买成功</h2>
            <p>您已成功购买 {{ selectedAsset.asset_name }}！</p>
            <button @click="closeSuccessModal">关闭</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 购物车弹窗 -->
  <!-- 购物车弹窗 -->
  <div v-if="showCartModal" class="cart-modal">
  <div class="cart-content">
    <h3>购物车</h3>
    
    <!-- 选项卡 -->
    <div class="tabs">
      <button 
        :class="{ active: activeTab === 'requested' }"
        @click="activeTab = 'requested'"
      >
        已申请的资产
      </button>
      <button 
        :class="{ active: activeTab === 'awaiting' }"
        @click="activeTab = 'awaiting'"
      >
        待确认的资产申请
      </button>
    </div>

    <!-- 已申请的资产 -->
    <div v-if="activeTab === 'requested'" class="cart-section">
      <h4>已申请购买的资产</h4>
      <ul>
        <li v-for="asset in requestedAssets" :key="asset.file_hash">
          <div class="cart-item">
            <p><strong>交易ID:</strong> {{ asset.asset_name }}</p>
            <p><strong>价格:</strong> {{ asset.price }} ETH</p>
            <p><strong>资产ID:</strong> {{ asset.file_hash }}</p>
            <p><strong>状态:</strong> {{ asset.status }}</p>
            <p><strong>卖家地址:</strong> {{ asset.seller_address }}</p>
            <p><strong>申请数量:</strong> {{ asset.quantity }}</p>

       
          </div>
        </li>
      </ul>
    </div>

    <!-- 待确认的资产 -->
    <div v-if="activeTab === 'awaiting'" class="cart-section">
      <h4>待确认的资产申请</h4>
      <ul>
        <li v-for="asset in awaitingAssets" :key="asset.file_hash">
          <div class="cart-item">
            <p><strong>交易ID:</strong> {{ asset.transaction_id }}</p>
            <p><strong>价格:</strong> {{ asset.price }} ETH</p>
            <p><strong>资产ID:</strong> {{ asset.file_hash }}</p>
            <p><strong>状态:</strong> {{ asset.status }}</p>
            <p><strong>卖家地址:</strong> {{ asset.seller_address }}</p>
            <p><strong>买家地址:</strong> {{ asset.buyer_address }}</p>
            <p><strong>申请数量:</strong> {{ asset.quantity }}</p>
            <div class="button-section">
  <button  
    class="confirm-button"
    v-if="asset.status === '待确认'" 
    @click="confirmTransaction(asset)" 
    :disabled="asset.status !== '待确认'"
  >
    确认交易
  </button>
</div>


          </div>
        </li>
      </ul>
    </div>

    <!-- 关闭按钮 -->
    <div class="cart-close">
      <button @click="closeCartModal">关闭</button>
    </div>
  </div>
</div>


  </div>
</template>


<script>
import axios from 'axios';

export default {
  name: 'MarketPlace',
  
  data() {
    return {
      username: '',
      userId: '',
      spinnerColor: '#007bff',
      isLoading: true,
      searchResults: [],
      searchTerm: '',
      isSearching: false,
      searchExecuted: false,
      displayedAssets: [], // 初始化为一个空数组
      selectedCategory: 'ALL',
      categories: [
        { value: 'ALL', label: '全部' },
        { value: 'NY', label: '能源' },
        { value: 'DL', label: '电力' },
        { value: 'TZ', label: '碳证' },
        { value: 'JT', label: '交通出行' },
        { value: 'YL', label: '医疗健康' },
        { value: 'ZX', label: '征信' },
        { value: 'JR', label: '金融' },
        { value: 'SZ', label: '数字版权' },
        { value: 'ZD', label: '自动驾驶' },
        { value: 'CL', label: '车联网' },
        { value: 'WH', label: '文化' },
        { value: 'FL', label: '法律' },
      ],
      industryMap: {
        NY: '能源',
        DL: '电力',
        TZ: '碳证',
        JT: '交通出行',
        YL: '医疗健康',
        ZX: '征信',
        JR: '金融',
        SZ: '数字版权',
        ZD: '自动驾驶',
        CL: '车联网',
        WH: '文化',
        FL: '法律',
      },
      assets: [],
      itemsPerPage: 8,
      currentPage: 1,
      totalAssets: 0,
      selectedAsset: null,
      showPurchaseModal: false,
      userBalance: 500,
      purchaseSuccess: false,
      showCartModal: false,
      activeTab: 'requested', // 默认显示已申请的资产
      requestedAssets: [],
      awaitingAssets: [],
      certificates: [],

    };
  },


  async mounted() {
  const token = localStorage.getItem('token');
  if (token) {
    const payload = this.parseJwt(token);
    this.username = decodeURIComponent(payload.username); // 获取并设置用户名
    console.log('当前登录用户名:', this.username);

    // 获取用户ID，并确保其完成
    await this.fetchUserId(this.username);

    // 请求证书
    await this.fetchCertificates();
    this.fetchAssets();
    this.fetchRequestedAssets();  // 获取已申请的资产
    this.fetchPendingAssets();

  }
},

  computed: {
    paginatedAssets() {
      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return this.displayedAssets.slice(start, end);
    },
    insufficientBalance() {
      return (this.selectedAsset?.price || 100) > this.userBalance;
    },
  },
  methods: {

    async fetchUserId(username) {
  try {
    const response = await axios.post('http://10.112.47.214:3000/api/get-user-id', { username });
    if (response.status === 200 && response.data.id) {
      this.userId = response.data.id;  // 成功获取 userId
      console.log('获取的用户ID:', this.userId);
    } else {
      console.error('获取用户ID失败:', response.data);
    }
  } catch (error) {
    console.error('请求用户ID时发生错误:', error);
  }
}
,
    parseJwt(token) {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    },

    async fetchCertificates() {
  if (!this.userId) {
    console.error('userId 为空，无法请求证书');
    return; // 如果 userId 为空，直接返回
  }

  try {
    const response = await axios.post('http://10.112.47.214:3000/api/get-certificates', {
      userId: this.userId,
    });
    if (response.status === 200 && response.data.certificates) {
      this.certificates = response.data.certificates.map(item => item.cert || '未知证书');
    } else {
      console.error('获取证书失败:', response.data);
      this.certificates = [];
    }
  } catch (error) {
    console.error('请求证书时发生错误:', error);
    this.certificates = [];
  }
},


async getCertAddr(selectedCert) {
      try {
        const certPath = `/home/super/r/GoSDK/crypto-config/wx-org1.chainmaker.org/user/${selectedCert}/${selectedCert}.sign.crt`;
        const response = await axios.post('http://10.112.47.214:9092/cert-to-addr', { cert_path: certPath });

        if (response.status === 200 && response.data.ethereum.address) {
          return response.data.ethereum.address;
        } else {
          throw new Error('证书地址获取失败');
        }
      } catch (error) {
        console.error('请求地址时发生错误:', error);
        throw new Error('证书地址获取失败，请检查网络连接或服务器状态');
      }
    },


async fetchRequestedAssets() {
  try {
    const certLists = [];

    // 获取 org1 的证书列表
    try {
      const org1Res = await axios.post('http://10.112.47.214:3000/api/get-certificates', {
        userId: this.userId,
      });
      if (org1Res.status === 200 && Array.isArray(org1Res.data.certificates)) {
        certLists.push(...org1Res.data.certificates.map(cert => ({
          org: 'wx-org1.chainmaker.org',
          cert: cert.cert
        })));
      } else {
        console.warn('org1 证书接口返回异常:', org1Res.data);
      }
    } catch (err) {
      console.error('获取 org1 证书失败:', err);
    }

    // 获取 org2 的证书列表
    try {
      const org2Res = await axios.post('http://10.112.47.214:3000/api/get-certificates2', {
        userId: this.userId,
      });
      if (org2Res.status === 200 && Array.isArray(org2Res.data.certificates)) {
        certLists.push(...org2Res.data.certificates.map(cert => ({
          org: 'wx-org2.chainmaker.org',
          cert: cert.cert
        })));
      } else {
        console.warn('org2 证书接口返回异常:', org2Res.data);
      }
    } catch (err) {
      console.error('获取 org2 证书失败:', err);
    }

    const allTransactions = [];

    for (const { org, cert } of certLists) {
      try {
        const certPath = `/home/super/r/GoSDK/crypto-config/${org}/user/${cert}/${cert}.sign.crt`;
        const addrRes = await axios.post('http://10.112.47.214:9092/cert-to-addr', {
          cert_path: certPath,
        });

        const certAddr = addrRes?.data?.ethereum?.address;
        if (!certAddr) {
          console.warn(`未能获取地址，证书: ${cert}`);
          continue;
        }

        const txRes = await axios.get(`http://10.112.47.214:3000/api/buyer-transaction-status/${certAddr}`);
        if (txRes.status !== 200 || !Array.isArray(txRes.data.transactions)) {
          console.warn(`交易状态返回异常，地址: ${certAddr}`, txRes.data);
          continue;
        }

        const formattedTxs = txRes.data.transactions.map(tx => ({
          asset_name: `Asset ${tx.transaction_id}`,
          price: 1.5,
          file_hash: tx.asset_id,
          status: tx.status,
          seller_address: tx.seller_address,
          buyer_address: tx.buyer_address,
          quantity: tx.quantity,
        }));

        allTransactions.push(...formattedTxs);
      } catch (err) {
        console.error(`处理证书 ${cert} 交易信息时出错:`, err);
      }
    }

    this.requestedAssets = allTransactions;

  } catch (error) {
    console.error('获取多证书资产时失败:', error);
  }
},

 async fetchPendingAssets() {
  try {
    const certLists = [];

    // 获取 org1 的证书
    try {
      const org1Res = await axios.post('http://10.112.47.214:3000/api/get-certificates', {
        userId: this.userId,
      });
      if (org1Res.status === 200 && Array.isArray(org1Res.data.certificates)) {
        certLists.push(...org1Res.data.certificates.map(cert => ({
          org: 'wx-org1.chainmaker.org',
          cert: cert.cert
        })));
      } else {
        console.warn('org1 证书接口异常:', org1Res.data);
      }
    } catch (err) {
      console.error('获取 org1 证书失败:', err);
    }

    // 获取 org2 的证书
    try {
      const org2Res = await axios.post('http://10.112.47.214:3000/api/get-certificates2', {
        userId: this.userId,
      });
      if (org2Res.status === 200 && Array.isArray(org2Res.data.certificates)) {
        certLists.push(...org2Res.data.certificates.map(cert => ({
          org: 'wx-org2.chainmaker.org',
          cert: cert.cert
        })));
      } else {
        console.warn('org2 证书接口异常:', org2Res.data);
      }
    } catch (err) {
      console.error('获取 org2 证书失败:', err);
    }

    const allPendingTx = [];

    for (const { org, cert } of certLists) {
      try {
        const certPath = `/home/super/r/GoSDK/crypto-config/${org}/user/${cert}/${cert}.sign.crt`;
        const addrRes = await axios.post('http://10.112.47.214:9092/cert-to-addr', {
          cert_path: certPath,
        });

        const certAddr = addrRes?.data?.ethereum?.address;
        if (!certAddr) {
          console.warn(`未能获取地址，证书: ${cert}`);
          continue;
        }

        const txRes = await axios.get(`http://10.112.47.214:3000/api/seller-pending-transactions/${certAddr}`);
        if (txRes.status !== 200 || !Array.isArray(txRes.data.pendingTransactions)) {
          console.warn(`交易状态返回异常，地址: ${certAddr}`, txRes.data);
          continue;
        }

        const formattedTxs = txRes.data.pendingTransactions.map(tx => ({
          transaction_id: tx.transaction_id,
          price: 1.5,
          file_hash: tx.asset_id,
          status: tx.status,
          seller_address: tx.seller_address,
          buyer_address: tx.buyer_address,
          quantity: tx.quantity,
        }));

        allPendingTx.push(...formattedTxs);
      } catch (err) {
        console.error(`处理证书 ${cert} 的待确认资产时出错:`, err);
      }
    }

    this.awaitingAssets = allPendingTx;

  } catch (error) {
    console.error('获取所有待确认资产时失败:', error);
  }
},


 /* async confirmTransaction(asset) {
  try {
    const isAgree = true;

    // 1. 获取交易详情，拿到 quality 字段
    const txDetail = await axios.get(`http://10.112.47.214:3000/api/get-transaction-detail/${asset.transaction_id}`);
    const qualityStr = txDetail.data.transaction?.quality;

    if (!qualityStr) {
      this.$message.error('无法获取交易权限类型');
      return;
    }
    
    // 假设从后端获取到的 expiration 是带 T 的 ISO 格式
    let expiration = txDetail.data.transaction?.expiration_time;

    // 如果 expiration 存在，直接使用带 T 的 ISO 格式
    if (expiration) {
      expiration = new Date(expiration.replace(' ', 'T')).toISOString();
    }

    // 2. 获取资产详情以补全 industry
    const assetDetailRes = await axios.get(`http://10.112.47.214:3000/api/asset/${asset.file_hash}`);
    asset.industry = assetDetailRes.data.industry;

    // 3. 确认交易（更新数据库）
    const response = await axios.post('http://10.112.47.214:3000/api/seller-confirm-transaction', {
      seller_address: asset.seller_address,
      transaction_id: asset.transaction_id,
      isAgree,
    });

    if (response.status === 200 && response.data.status === '已确认') {
      this.$message.success('交易已确认');
      asset.status = '已确认';

      // 4. 遍历权限字段（如："查阅权,加工权"）
      const qualityList = qualityStr.split(',').map(q => q.trim());
      let hasOwnership = false;

      for (const rightType of qualityList) {
        if (rightType === '所有权') {
          hasOwnership = true; // 延后处理
          continue;
        }

        const permissionPayload = {
          owner: asset.buyer_address,
          tokenID: asset.file_hash,
          expiration: expiration,
          rightType
        };

        console.log('调用 BuyPermission:', permissionPayload);5
        const permissionResponse = await axios.post('http://10.112.47.214:8848/pre/BuyPermission', permissionPayload);

        if (permissionResponse.status !== 200 || permissionResponse.data.code !== 0) {
          this.$message.warning(`权限 ${rightType} 交易失败`);
        } else {
          this.$message.success(`权限 ${rightType} 交易成功`);
        }
      }

      // 5. 如果包含所有权，则调用资产转移
      if (hasOwnership) {
        await this.transferAsset(asset);
      }

    } else {
      this.$message.error('交易确认失败');
    }

  } catch (error) {
    console.error('❌ 确认交易流程异常:', error);
    this.$message.error('确认交易时发生错误');
  }
},*/


    /*************async confirmTransaction(asset) {
  try {
    const isAgree = true;

    // --- Step 1: 获取交易和资产的必要信息 ---
    const txDetail = await axios.get(`http://10.112.47.214:3000/api/get-transaction-detail/${asset.transaction_id}`);
    const transactionInfo = txDetail.data.transaction;
    if (!transactionInfo || !transactionInfo.quality) {
      this.$message.error('无法获取交易详情或权限类型');
      return;
    }
    console.log("user_id", transactionInfo.owner_id);
    const qualityStr = transactionInfo.quality;
    let expiration = transactionInfo.expiration_time;
    if (expiration) {
      expiration = new Date(expiration.replace(' ', 'T')).toISOString();
    }
    const assetDetailRes = await axios.get(`http://10.112.47.214:3000/api/asset/${asset.file_hash}`);
    asset.industry = assetDetailRes.data.industry;

    // --- Step 2: 在数据库中确认交易状态 ---
    const response = await axios.post('http://10.112.47.214:3000/api/seller-confirm-transaction', {
      seller_address: asset.seller_address,
      transaction_id: asset.transaction_id,
      isAgree,
    });
    if (response.status !== 200 || response.data.status !== '已确认') {
      this.$message.error('交易确认失败');
      return;
    }
    this.$message.success('交易已在数据库中确认');
    asset.status = '已确认';

    // --- Step 3: 处理所有链上交易（所有权和使用权）---
    
    // 【关键修改】引入一个总的成功标志位
    let anyTransactionSucceeded = false; 

    const qualityList = qualityStr.split(',').map(q => q.trim());
    let hasOwnership = qualityList.includes('所有权');

    // 处理使用权 (BuyPermission)
    for (const rightType of qualityList) {
      if (rightType === '所有权') continue; // 所有权单独处理

      const permissionPayload = {
        owner: asset.buyer_address,
        tokenID: asset.file_hash,
        expiration: expiration,
        rightType
      };

      try {
        console.log(`调用 BuyPermission for [${rightType}]:`, permissionPayload);
        const permissionResponse = await axios.post('http://10.112.47.214:8848/pre/BuyPermission', permissionPayload);
        if (permissionResponse.status === 200 && permissionResponse.data.code === 0) {
          this.$message.success(`权限 [${rightType}] 交易成功`);
          anyTransactionSucceeded = true; // 【关键修改】只要有一次成功，就标记
        } else {
          this.$message.warning(`权限 [${rightType}] 交易失败: ${permissionResponse.data.message}`);
        }
      } catch (permError) {
        console.error(`购买权限 [${rightType}] 异常:`, permError);
        this.$message.error(`权限 [${rightType}] 交易时发生网络错误`);
      }
    }

    // 处理所有权 (transferAsset)
    if (hasOwnership) {
      const transferSuccess = await this.transferAsset(asset);
      if (transferSuccess) {
        anyTransactionSucceeded = true; // 【关键修改】转移成功，也标记
      }
    }

    // --- Step 4: 【统一处理】根据交易是否成功，决定是否存入二次交易表 ---
    
    // 【关键修改】最后检查总的成功标志位
   if (anyTransactionSucceeded) {
  console.log('✅ 至少有一项权益交易成功，开始处理二次销售入库...');
  
  try {
    // 4.1. 获取资产的完整信息作为基础模板
    const assetDetailsResponse = await axios.get(`http://10.112.47.214:3000/api/get-asset-details/${asset.file_hash}`);
    
    if (assetDetailsResponse.status === 200) {
      const assetDetails = assetDetailsResponse.data;
      console.log('获取到资产完整信息:', assetDetails);

      // 4.2. 检查原始资产是否允许二次销售
      if (assetDetails.allow_resale === 1) {
        console.log('该资产允许二次交易，准备存入 resalable_assets 表。');

        // 【=============== 核心修改在这里 ===============】
        // 4.3. 准备要存入新表的数据
        
        // 我们从交易信息中获取买家实际购买的权益列表
        const purchasedRights = qualityStr.split(',').map(q => q.trim());
        
        const resalableData = {
          ...assetDetails, // 先复制所有原始信息作为模板

          // --- 关键覆盖操作 ---
          user_id: transactionInfo.buyer_id,        // 覆盖为新所有者(买家)的ID
          current_owner_address: asset.buyer_address, // 覆盖为新所有者(买家)的地址
          
          // 根据买家购买的权益，重置可出售权益字段
          // 无论原始资产的权益是什么，新记录只反映本次购买的权益
          can_sell_asset: purchasedRights.includes('所有权') ? 1 : 0,
          can_sell_view: purchasedRights.includes('查阅权') ? 1 : 0,
          can_sell_process: purchasedRights.includes('加工权') ? 1 : 0,
        };
        
        // 移除旧的ID，让新表自增
        delete resalableData.id;

        console.log('准备存入 resalable_assets 的最终数据:', resalableData);
        
        // 4.4. 调用接口，存入新表
        await axios.post('http://10.112.47.214:3000/api/save-resalable-asset', resalableData);
        
        console.log('成功请求将资产存入 resalable_assets 表。');
        this.$message.info('该资产已成功加入可二次交易列表！');

      } else {
        console.log('ℹ️ 该资产的原始设置不允许二次交易 (allow_resale is not 1)。');
      }
    } else {
      console.error('获取资产详细信息失败:', assetDetailsResponse.data.message);
    }
  } catch (postProcessError) {
    console.error('❌ 交易后处理（二次销售入库）失败:', postProcessError);
    this.$message.error('交易后处理失败，请联系管理员。');
  }

} else {
    console.log('❌ 所有权益交易均未成功，不执行二次销售入库。');
    this.$message.error('所有链上交易均未成功，请检查区块链网络或联系管理员。');
}

  } catch (error) {
    console.error('❌ 确认交易顶层流程异常:', error);
    this.$message.error('确认交易时发生未知错误，请查看控制台。');
  }
},

****************//////

async confirmTransaction(asset) { 
  try {
    const isAgree = true;

    // Step 1: 获取交易和资产的必要信息
    const txDetail = await axios.get(`http://10.112.47.214:3000/api/get-transaction-detail/${asset.transaction_id}`);
    const transactionInfo = txDetail.data.transaction;
    if (!transactionInfo || !transactionInfo.quality) {
      this.$message.error('无法获取交易详情或权限类型');
      return;
    }
    const qualityStr = transactionInfo.quality;
    let expiration = transactionInfo.expiration_time;
    if (expiration) {
      expiration = new Date(expiration.replace(' ', 'T')).toISOString();
    }

    const assetDetailRes = await axios.get(`http://10.112.47.214:3000/api/asset/${asset.file_hash}`);
    asset.industry = assetDetailRes.data.industry;

    const response = await axios.post('http://10.112.47.214:3000/api/seller-confirm-transaction', {
      seller_address: asset.seller_address,
      transaction_id: asset.transaction_id,
      isAgree,
    });
    if (response.status !== 200 || response.data.status !== '已确认') {
      this.$message.error('交易确认失败');
      return;
    }
    this.$message.success('交易已在数据库中确认');
    asset.status = '已确认';

    let anyTransactionSucceeded = false;
    const qualityList = qualityStr.split(',').map(q => q.trim());
    let hasOwnership = qualityList.includes('所有权');

    for (const rightType of qualityList) {
      if (rightType === '所有权') continue;
      const permissionPayload = {
        owner: asset.buyer_address,
        tokenID: asset.file_hash,
        expiration: expiration,
        rightType
      };
      try {
        const permissionResponse = await axios.post('http://10.112.47.214:8848/pre/BuyPermission', permissionPayload);
        if (permissionResponse.status === 200 && permissionResponse.data.code === 0) {
          this.$message.success(`权限 [${rightType}] 交易成功`);
          anyTransactionSucceeded = true;
        } else {
          this.$message.warning(`权限 [${rightType}] 交易失败: ${permissionResponse.data.message}`);
        }
      } catch (permError) {
        console.error(`购买权限 [${rightType}] 异常:`, permError);
        this.$message.error(`权限 [${rightType}] 交易时发生网络错误`);
      }
    }

    if (hasOwnership) {
      const transferSuccess = await this.transferAsset(asset);
      if (transferSuccess) {
        anyTransactionSucceeded = true;
      }
    }

    if (anyTransactionSucceeded) {
      try {
        const assetDetailsResponse = await axios.get(`http://10.112.47.214:3000/api/get-asset-details/${asset.file_hash}`);
        if (assetDetailsResponse.status === 200) {
          const assetDetails = assetDetailsResponse.data;
          if (assetDetails.allow_resale === 1) {
            const purchasedRights = qualityStr.split(',').map(q => q.trim());
            const resalableData = {
              ...assetDetails,
              user_id: transactionInfo.buyer_id,
              current_owner_address: asset.buyer_address,
              can_sell_asset: purchasedRights.includes('所有权') ? 1 : 0,
              can_sell_view: purchasedRights.includes('查阅权') ? 1 : 0,
              can_sell_process: purchasedRights.includes('加工权') ? 1 : 0,
              number: asset.purchase_quantity || 1 // 新增：购买数量
            };
            delete resalableData.id;

            await axios.post('http://10.112.47.214:3000/api/save-resalable-asset', resalableData);
            this.$message.info('该资产已成功加入可二次交易列表');

            await axios.post('http://10.112.47.214:3000/api/update-asset-quantity', {
              file_hash: asset.file_hash,
              quantity_to_deduct: asset.purchase_quantity || 1,
              purchased_rights: purchasedRights
            });
          }
        }
      } catch (postProcessError) {
        console.error('交易后处理（二次销售入库）失败:', postProcessError);
        this.$message.error('交易后处理失败，请联系管理员');
      }
    } else {
      this.$message.error('所有链上交易均未成功，请检查区块链网络或联系管理员');
    }
  } catch (error) {
    console.error('确认交易顶层流程异常:', error);
    this.$message.error('确认交易时发生未知错误，请查看控制台');
  }
}
,

  /*async confirmTransaction(asset) {
    try {
      // 确认交易状态
      const isAgree = true; // 假设用户同意
      console.log("正在确认交易...");
      const response = await axios.post('http://10.112.47.214:3000/api/seller-confirm-transaction', {
        seller_address: asset.seller_address,
        transaction_id: asset.transaction_id,
        isAgree,
      });

      if (response.status === 200 && response.data.status === '已确认') {
        this.$message.success('交易已确认');
        
        // 更新资产状态为已确认
        asset.status = '已确认';

        // 资产转移操作
        await this.transferAsset(asset);

      } else {
        this.$message.error('交易确认失败');
      }
    } catch (error) {
      console.error('确认交易时发生错误:', error);
      this.$message.error('确认交易时发生错误');
    }
  },*/

  /*async transferAsset(asset) {
    try {
      // 获取证书地址（作为买家地址）

      // 打印传递给 TransferFrom 的参数
      console.log("Transferring Asset:");
      console.log("From (Asset's owner address):", asset.seller_address);  // 卖家地址
      console.log("To (Selected certificate address):", asset.buyer_address);  // 证书地址（买家地址）
      console.log("TokenId (Asset's file hash):", asset.file_hash);  // 资产的文件哈希值作为 tokenId

      const transferResponse = await axios.post('http://10.112.47.214:8848/pre/TransferFrom', {
        from: asset.seller_address,
        to: asset.buyer_address,
        tokenId: asset.file_hash,
      });

      if (transferResponse.status === 200 && transferResponse.data.code === 0) {
        this.$message.success('资产转移成功');
        console.log('资产转移成功', transferResponse.data);

        // 更新当前拥有者的证书地址为新拥有者
        await axios.post('http://10.112.47.214:3000/api/update-owner', {
          assetId: asset.file_hash,
          newOwner: asset.buyer_address
        })
        .then(response => {
          console.log('成功更新当前拥有者:', response.data);

        })
        .catch(error => {
          console.error('更新当前拥有者失败:', error);
        });

      } else {
        throw new Error('资产转移失败');
      }
    } catch (error) {
      console.error('资产转移失败:', error);
      alert('资产转移失败，请重试。');
    }
  },*/


  /*async transferAsset(asset) {
  try {
    console.log("准备转移资产:");
    console.log("卖家地址:", asset.seller_address);
    console.log("买家地址:", asset.buyer_address);
    console.log("资产ID:", asset.file_hash);
    console.log("资产领域:", asset.industry);

    // 定义不可分割资产的领域
    const indivisibleIndustries = ['NY', 'DL', 'TZ', 'JT', 'YL', 'ZX', 'JR'];

    let transferResponse;

    if (indivisibleIndustries.includes(asset.industry)) {
      // 不可分割资产，调用 TransferFrom
      transferResponse = await axios.post('http://localhost:8848/pre/TransferFrom', {
        from: asset.seller_address,
        to: asset.buyer_address,
        tokenId: asset.file_hash,
      });
    } else {
      // 可分割资产，调用 En-Transfer
      transferResponse = await axios.post('http://localhost:8848/pre/En-Transfer', {
        to: asset.buyer_address,
        amount: asset.quantity.toString(), // 确保是字符串
      });
    }

    if (transferResponse.status === 200 && transferResponse.data.code === 0) {
      this.$message.success('资产转移成功');
      console.log('资产转移成功', transferResponse.data);

      // 更新当前拥有者为新买家
      await axios.post('http://10.112.47.214:3000/api/update-owner', {
        assetId: asset.file_hash,
        newOwner: asset.buyer_address
      })
      .then(response => {
        console.log('成功更新当前拥有者:', response.data);
      })
      .catch(error => {
        console.error('更新当前拥有者失败:', error);
      });

    } else {
      throw new Error('资产转移失败，链上返回错误');
    }
  } catch (error) {
    console.error('资产转移失败:', error);
    alert('资产转移失败，请重试。');
  }
},*/



/*async transferAsset(asset) {
  try {
    console.log("卖家地址:", asset.seller_address);
    console.log("买家地址:", asset.buyer_address);
    console.log("资产ID:", asset.file_hash);
    console.log("资产领域:", asset.industry);

    // 定义不可分割资产的领域
    const indivisibleIndustries = ['NY', 'DL', 'TZ', 'JT', 'YL', 'ZX', 'JR'];

    let transferResponse;

    if (indivisibleIndustries.includes(asset.industry)) {
      console.log("资产类型：不可分割，调用 TransferFrom 接口...");
      // 不可分割资产，调用 TransferFrom
      console.log("POST 请求 http://localhost:8848/pre/TransferFrom 参数:", {
        from: asset.seller_address,
        to: asset.buyer_address,
        tokenId: asset.file_hash,
      });

      transferResponse = await axios.post('http://localhost:8848/pre/TransferFrom', {
        from: asset.seller_address,
        to: asset.buyer_address,
        tokenId: asset.file_hash,
      });

    } else {
      console.log("资产类型：可分割，调用 En-Transfer 接口...");
      // 可分割资产，调用 En-Transfer
      console.log("POST 请求 http://localhost:8848/pre/En-Transfer 参数:", {
        to: asset.buyer_address,
        amount: asset.quantity.toString(),
      });

      transferResponse = await axios.post('http://localhost:8848/pre/En-Transfer', {
        to: asset.buyer_address,
        amount: asset.quantity.toString(),
      });
    }

    console.log("链上接口响应:", transferResponse.data);

    if (transferResponse.status === 200 && transferResponse.data.code === 0) {
      this.$message.success('资产转移成功');
      console.log('✅ 资产转移成功！交易数据:', transferResponse.data);

      // 更新当前拥有者为新买家
      console.log("准备更新资产当前拥有者到:", asset.buyer_address);

      await axios.post('http://10.112.47.214:3000/api/update-owner', {
        assetId: asset.file_hash,
        newOwner: asset.buyer_address
      })
      .then(response => {
        console.log('✅ 成功更新当前拥有者:', response.data);
      })
      .catch(error => {
        console.error('❌ 更新当前拥有者失败:', error);
      });

    } else {
      console.error('❌ 链上返回错误，资产转移失败，返回数据:', transferResponse.data);
      throw new Error('资产转移失败，链上返回错误');
    }
  } catch (error) {
    console.error('❌ 资产转移流程异常:', error);
    alert('资产转移失败，请重试。');
  }
},*/


async transferAsset(asset) {
  try {
    console.log("⚙️ 开始资产转移流程...");
    console.log("卖家地址:", asset.seller_address);
    console.log("买家地址:", asset.buyer_address);
    console.log("资产ID:", asset.file_hash);
    console.log("资产领域:", asset.industry);

    // 收集所有证书和地址映射
    const allCerts = [];

    const orgs = [
      { orgName: 'wx-org1.chainmaker.org', api: 'get-certificates' },
      { orgName: 'wx-org2.chainmaker.org', api: 'get-certificates2' },
    ];

    for (const { orgName, api } of orgs) {
      try {
        const res = await axios.post(`http://10.112.47.214:3000/api/${api}`, {
          userId: this.userId,
        });

        if (res.status === 200 && Array.isArray(res.data.certificates)) {
          for (const { cert } of res.data.certificates) {
            const certPath = `/home/super/r/GoSDK/crypto-config/${orgName}/user/${cert}/${cert}.sign.crt`;
            const addrRes = await axios.post('http://10.112.47.214:9092/cert-to-addr', {
              cert_path: certPath,
            });
            const addr = addrRes?.data?.ethereum?.address;
            if (addr) {
              allCerts.push({ cert, orgName, addr });
            }
          }
        }
      } catch (e) {
        console.error(`获取 ${api} 证书或地址失败:`, e);
      }
    }

    // 根据 asset.buyer_address 找到匹配的 orgName 和 cert
    const certInfo = allCerts.find(item => item.addr === asset.seller_address);
    if (!certInfo) {
      throw new Error(`未找到与地址 ${asset.seller_address} 匹配的证书`);
    }

    console.log("🔍 找到对应证书与组织:", certInfo);

    // Step 1: DynamicCertConfig
    const configResponse = await axios.post('http://10.112.47.214:8848/pre/DynamicCertConfig', {
      clientName: certInfo.cert,
      orgName: certInfo.orgName
    });

    if (configResponse.status !== 200) {
      throw new Error('❌ DynamicCertConfig 配置失败');
    }

    // Step 2: 资产转移（判断资产是否分割）
    const indivisibleIndustries = ['DL', 'TZ', 'JT', 'YL', 'ZX', 'JR'];
    let transferResponse;

    if (indivisibleIndustries.includes(asset.industry)) {
      console.log("🛡️ 资产类型：不可分割，调用 TransferFrom");
      transferResponse = await axios.post('http://10.112.47.214:8848/pre/TransferFrom', {
        from: asset.seller_address,
        to: asset.buyer_address,
        tokenId: asset.file_hash,
      });
    } else {
      console.log("🛡️ 资产类型：可分割，调用 En-Transfer");
      transferResponse = await axios.post('http://10.112.47.214:8848/pre/En-Transfer', {
        to: asset.buyer_address,
        amount: asset.quantity.toString(),
      });
    }

    if (transferResponse.status === 200 && transferResponse.data.code === 0) {
      this.$message.success('资产转移成功');
      console.log('✅ 资产链上转移成功');

      await axios.post('http://10.112.47.214:3000/api/update-owner', {
        assetId: asset.file_hash,
        newOwner: asset.buyer_address
      });
    } else {
      throw new Error('❌ 链上转移失败，返回值异常');
    }
  } catch (error) {
    console.error('❌ 资产转移流程异常:', error);
    alert('资产转移失败，请稍后重试。');
  }
},



    
  async checkAsset(assetID, userID, filehash) {
    try {
      const response = await axios.get('/checkAsset', {
        params: { assetID, userID, filehash },
      });
      const result = response.data.checkResult;
      if (result === 'success') {
        return true;
      } else {
        this.$message.error('您无权限购买此资产。');
        return false;
      }
    } catch (error) {
      this.$message.error(`校验失败：${error.response?.data?.error || error.message}`);
      return false;
    }
  },



  async confirmPurchase() {
    if (!this.selectedAsset) return;

    const hasPermission = await this.checkAsset(
      this.selectedAsset.asset_id,
      this.userId,
      this.selectedAsset.file_hash
    );

    if (!hasPermission) {
      return;
    }

    // 执行购买逻辑（假设这里是前端展示，真实购买由后端完成）
    if (this.insufficientBalance) {
      this.$message.error('余额不足，无法完成购买。');
      return;
    }

    // 模拟购买成功逻辑
    this.purchaseSuccess = true;
    this.userBalance -= this.selectedAsset.price || 100; // 更新余额
    this.closePurchaseModal();
  },


    selectAsset(asset) {
    this.$router.push({ name: 'AssetDetail', params: { id: asset.file_hash } });
  },
    searchAssets() {
      if (this.searchTerm.trim() !== '') {
        this.displayedAssets = this.assets.filter(
          (asset) =>
            (asset.asset_name &&
              asset.asset_name.toLowerCase().includes(this.searchTerm.toLowerCase()))
        );
        this.isSearching = true;
        this.searchExecuted = true;
        this.currentPage = 1; // 搜索时重置到第一页
      } else {
        this.clearSearch();
      }
    },
    clearSearch() {
      this.isSearching = false;
      this.searchTerm = '';
      this.displayedAssets = this.assets; // 清除搜索后显示全部资产
      this.searchExecuted = false;
    },
    /*async filterByCategory(category) {
      this.selectedCategory = category;
      this.currentPage = 1;

      try {
        const response = await axios.get('http://10.112.47.214:3000/api/available-assets', {
          params: { industry: category !== 'ALL' ? category : '' },
        });
        this.assets = response.data;
        this.displayedAssets = this.assets; // 初始化显示为全部资产
        this.totalAssets = this.assets.length;
      } catch (error) {
        console.error('获取资产数据失败:', error);
      }
    },*/

    async filterByCategory(category) {
  this.selectedCategory = category;
  this.currentPage = 1;
  this.isLoading = true;

  try {
    // 准备请求参数
    const params = {
      industry: category !== 'ALL' ? category : undefined
    };

    // 1. 并行发起两个带筛选参数的请求
    const [availableResponse, resalableResponse] = await Promise.all([
      axios.get('http://10.112.47.214:3000/api/available-assets', { params }),
      axios.get('http://10.112.47.214:3000/api/resalable-assets', { params })
    ]);

    const availableAssets = availableResponse.data || [];
    const resalableAssets = resalableResponse.data || [];

    // 【核心修改】
    // 2. 同样，直接合并两个数组
    const finalAssets = [...availableAssets, ...resalableAssets];

    // 3. 更新组件状态
    this.assets = finalAssets;
    this.displayedAssets = this.assets;
    this.totalAssets = this.assets.length;
    console.log(`按分类 [${category}] 筛选完成，共显示 ${this.totalAssets} 条资产记录。`);

  } catch (error) {
    console.error(`按分类 [${category}] 筛选资产数据失败:`, error);
    this.assets = [];
    this.displayedAssets = [];
    this.totalAssets = 0;
  }
  this.isLoading = false;
},


    handlePageChange(page) {
      this.currentPage = page;
    },

    /*
    async fetchAssets() {
      this.isLoading = true;
      try {
        const response = await axios.get('http://10.112.47.214:3000/api/available-assets');
        this.assets = response.data;
        this.displayedAssets = this.assets; // 初始化显示全部资产
        this.totalAssets = this.assets.length;
      } catch (error) {
        console.error('获取资产数据失败:', error);
      }
      this.isLoading = false;
    },*/

    async fetchAssets() { 
  this.isLoading = true;
  try {
    // 1. 并行发起两个请求，获取两类资产数据
    const [availableResponse, resalableResponse] = await Promise.all([
      axios.get('http://10.112.47.214:3000/api/available-assets'),
      axios.get('http://10.112.47.214:3000/api/resalable-assets')
    ]);

    // 打印接口原始返回内容
    console.log('可交易资产返回数据:', availableResponse.data);
    console.log('二次交易资产返回数据:', resalableResponse.data);

    const availableAssets = availableResponse.data || [];
    const resalableAssets = resalableResponse.data || [];

    // 【核心修改】
    // 2. 直接将两个数组合并成一个，不进行任何去重操作
    const finalAssets = [...availableAssets, ...resalableAssets];

    // 3. 更新组件状态
    this.assets = finalAssets;
    this.displayedAssets = this.assets;
    this.totalAssets = this.assets.length;

    console.log(`交易市场加载完成，共显示 ${this.totalAssets} 条资产记录。`);

  } catch (error) {
    console.error('获取市场资产数据失败:', error);
    // 错误处理，清空数据
    this.assets = [];
    this.displayedAssets = [];
    this.totalAssets = 0;
  }
  this.isLoading = false;
},


    truncateHash(hash) {
      return `${hash.substring(0, 6)}...${hash.substring(hash.length - 4)}`;
    },


    toggleCart() {
      this.showCartModal = !this.showCartModal;
    },
    closeCartModal() {
      this.showCartModal = false;
    },
    
  },
  /*mounted() {
    this.fetchAssets();
    
   // this.spinnerColor = this.getRandomColor();
  }*/
};

</script>

<style scoped>
.market {
  width: 100%;
  min-height: 100vh;
  background: #f0f2f5; /* 更柔和的背景色 */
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

.search-section {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px; /* 搜索框和按钮之间的间距 */
  margin-bottom: 20px;
}

.search-input-container {
  display: flex;
  align-items: center;
  border: 1px solid #ddd;
  border-radius: 20px; /* 圆角效果 */
  padding: 5px 10px;
  background-color: #fff;
  width: 600px; /* 设置宽度 */
  box-shadow: 0px 2px 5px rgba(0, 0, 0, 0.1); /* 阴影效果 */
}

.search-input-container input {
  border: none;
  outline: none;
  width: 100%;
  padding: 8px;
  font-size: 16px;
  color: #333;
}

.search-icon {
  color: #888;
  font-size: 18px;
  margin-right: 8px; /* 调整图标与输入框之间的间距 */
}

.button-container {
  display: flex;
  gap: 8px; /* 按钮之间的间距 */
}

.search-button,
.clear-button {
  padding: 8px 16px;
  font-size: 14px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.search-button {
  background-color: #007bff;
  color: white;
}

.clear-button {
  background-color: #f44336;
  color: white;
}

.search-button:hover {
  background-color: #0056b3;
}

.clear-button:hover {
  background-color: #d32f2f;
}


.cart-button-container {
  position: absolute;
  top: 20px;
  right: 20px;
}

.cart-button {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
}

.cart-modal {
  position: fixed;
  top: 20px;
  right: 20px;
  width: 300px;
  height: 90%;
  background-color: white;
  box-shadow: -4px 0 6px rgba(0, 0, 0, 0.1);
  z-index: 1001;
  padding: 20px;
  border-radius: 8px; /* 可选：增加圆角，使其更加美观 */
  
}



.cart-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  height: 100%;
  overflow: hidden; /* 防止内容溢出模态框 */
}

.cart-section {
  flex: 1;
  overflow-y: auto;
  max-height: 70vh; /* 控制最大高度，使其可滚动 */
  padding-right: 8px; /* 给滚动条留点空间 */
}

/* 可选：自定义滚动条样式（提升美观度） */
.cart-section::-webkit-scrollbar {
  width: 6px;
}

.cart-section::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: 4px;
}




.requested-assets, .awaiting-assets {
  margin-bottom: 20px;
}

button {
  padding: 10px;
  margin-top: 10px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

button:hover {
  background-color: #0056b3;
}

.tabs {
  display: flex;
  gap: 20px; /* 控制选项之间的间距 */
  margin-bottom: 20px; /* 增加底部间距 */
}
.tabs button {
  padding: 10px;
  margin-right: 10px;
  border: none;
  background-color: #f1f1f1;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.tabs button.active {
  background-color: #007bff;
  color: white;
}

.tabs button:hover {
  background-color: #ddd;
}

.cart-close {
  margin-top: auto; /* 将关闭按钮推到弹窗底部 */
  display: flex;
  justify-content: center;
  width: 100%;
}

.cart-close button {
  padding: 10px 20px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.cart-close button:hover {
  background-color: #0056b3;
}


.cart-item {
  margin-bottom: 15px;
  padding: 10px;
  background-color: #f9f9f9;
  border-radius: 6px;
  border: 1px solid #ddd;
  word-wrap: break-word; /* 允许子元素换行 */
  max-width: 60%; /* 确保容器宽度不会超出 */
}

.cart-item p {
  margin: 5px 0;
  font-size: 14px;
  word-wrap: break-word; /* 允许文本换行 */
  white-space: normal;  /* 取消不换行 */
  overflow-wrap: break-word; /* 如果文本过长，强制换行 */
  display: block;  /* 强制 p 标签为块级元素，确保换行 */
}

/* 限制id的长度 */
.cart-item p strong {
  font-weight: bold;
  word-break: break-word; /* 强制长文本换行 */
}



.cart-item strong {
  font-weight: bold;
}

.cart-section ul {
  list-style-type: none;
  padding: 0;
}

.cart-section li {
  margin-bottom: 20px;
}

.button-section {
  display: flex;
  justify-content: center;  /* 水平居中 */
  align-items: center;  /* 垂直居中 */
  height: 100%;  /* 确保父容器有足够的高度来居中按钮 */
}

.confirm-button {
  padding: 10px 20px;
  background-color: #007bff;  /* 蓝色背景 */
  color: white;
  border: none;
  border-radius: 5px;  /* 圆角效果 */
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s ease, transform 0.2s ease;  /* 平滑的背景色过渡和缩放效果 */
}

.confirm-button:hover {
  background-color: #0056b3;  /* 鼠标悬停时的颜色变化 */
  transform: scale(1.05);  /* 悬停时稍微放大 */
}

.confirm-button:active {
  background-color: #004085;  /* 点击时的颜色变化 */
  transform: scale(0.98);  /* 点击时略微缩小 */
}

.confirm-button:disabled {
  background-color: #c6c6c6;  /* 禁用时的颜色 */
  cursor: not-allowed;  /* 禁用时禁止点击效果 */
}

.confirm-button:disabled:hover {
  background-color: #c6c6c6;  /* 禁用时鼠标悬停颜色不变 */
}



/* 筛选按钮样式 */
.filter-buttons {
  display: flex;
  justify-content: center;
  flex-wrap: nowrap; /* 禁止换行 */
  overflow-x: auto; /* 启用水平滚动 */
  margin-bottom: 40px;
}

.filter-buttons button {
  flex: 0 0 auto; /* 确保按钮不会自动缩小 */
  padding: 12px 20px;
  margin: 10px 5px; /* 减小间距以适应一行 */
  border: 1px solid #c7c7c8;
  border-radius: 4px;
  background-color: #e7e8eb;
  color: rgb(7, 7, 7);
  cursor: pointer;
  white-space: nowrap; /* 确保按钮文字不换行 */
}

.filter-button {
  min-height: 40px; 
  transition: background-color 0.3s ease, color 0.3s ease;
}

.filter-button:hover {
  background-color: #409EFF !important;
  color: #fff !important;
}

.filter-button.active {
  background-color: #409EFF !important;
  color: #fff !important;
}


/* 资产展示样式 */
.assets-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 30px;
  margin-bottom: 30px;
}

.asset-item {
  width: 220px;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  overflow: hidden;
  text-align: center;
  background-color: #fff;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1); /* 阴影效果 */
  transition: transform 0.3s ease, box-shadow 0.3s ease; /* 平滑的悬停效果 */
  cursor: pointer;
}
.asset-item:hover {
  transform: scale(1.05); /* 放大整个卡片 */
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.15);
}

.image-container {
  width: 100%;
  height: 220px; /* 固定高度 */
  overflow: hidden; /* 确保图片超出容器时被裁剪 */
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  transition: transform 0.3s ease; /* 添加过渡效果 */
}

.image-container img {
  width: 100%;
  height: 100%;
  object-fit: cover; /* 确保图片填充容器并裁剪溢出部分 */
  object-position: center; /* 确保图片居中 */
  display: block;
  transition: transform 0.3s ease; /* 添加图片的过渡效果 */
}
.asset-item:hover .image-container img {
  transform: scale(1.1); /* 悬停时放大图片 */
}


.asset-info {
  padding: 15px;
  background: #f9f9f9; /* 使用浅灰色背景来分隔内容区域 */
}
.asset-info p {
  margin: 5px 0;
  font-size: 15px;
  color: #333;
}

.asset-info strong {
  font-weight: 600;
  color: #333; /* 突出显示关键字 */
}

/* 分页容器居中对齐 */
.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

/* 分页栏的样式 */
.pagination {
  display: flex;
  justify-content: center; /* 将分页符靠右 */
  align-items: center;
  margin-top: 100px; /* 根据需求调整这个值 */
}

.pagination button {
  padding: 10px;
  margin: 0 10px;
  border: none;
  background-color: #007bff;
  color: white;
  border-radius: 4px;
  cursor: pointer;
}

.pagination span {
  font-size: 16px;
  color: #333;
}

/* 弹窗样式 */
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
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 20px;
  border-radius: 8px;
  max-width: 500px;
  width: 100%;
  text-align: center;
}


.modal-image {
  width: 400px; /* 调整为更大的宽度 */
  height: 400px; /* 调整为更大的高度 */
  object-fit: cover; /* 保持图片比例，裁剪溢出的部分 */
  margin-bottom: 20px;
}

/* 按钮区域的布局 */
.modal-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 20px;
}

.buy-button,
.close-button {
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.buy-button {
  background-color: #007bff;
  color: white;
}

.close-button {
  background-color: #434547;
  color: white;
}

.spinner {
  display: inline-block;
  width: 60px;
  height: 60px;
  border: 5px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-container {
  position: absolute;
  top: 40%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10;
}


.content {
  position: relative; /* 为相对定位的父容器 */
}

</style>
