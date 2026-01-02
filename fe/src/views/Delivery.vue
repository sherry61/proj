<template>
  <div class="delivery">
    <div class="main-content">

      <div class="content">
        <h2 class="title">交付</h2>

        <!-- 顶部 3 个操作按钮 -->
        <div class="actions">
  <button class="action-btn"
          :class="{ active: activeTab === 'contract' }"
          @click="setActiveTab('contract'); openContractTip()">
    签约交付
  </button>
  <button class="action-btn"
          :class="{ active: activeTab === 'createVm' }"
          @click="setActiveTab('createVm'); openCreateVmFlow()">
    创建虚机
  </button>
  <button class="action-btn"
          :class="{ active: activeTab === 'openVm' }"
          @click="setActiveTab('openVm'); openVmPanel = true">
    打开虚机
  </button>
</div>


        <!-- ============ 创建虚机：弹窗① 选择订单 ============ -->
        <div v-if="orderModal.open" class="modal" @click.self="orderModal.open=false">
          <div class="modal-content wide-modal">
            <h3>选择交易订单</h3>

            <div class="toolbar">
              <el-select v-model="orderModal.filterStatus" placeholder="筛选状态(可选)" clearable style="width: 180px">
                <el-option label="已确认" value="已确认" />
                <el-option label="待确认" value="待确认" />
                <el-option label="已拒绝" value="已拒绝" />
              </el-select>
              <el-input
                v-model="orderModal.keyword"
                placeholder="按交易ID / 资产ID搜索"
                clearable style="width: 260px; margin-left: 10px"
              />
              <el-button type="primary" plain @click="loadOrders">刷新</el-button>
            </div>

            <div class="table-container" style="max-height: 360px; overflow:auto;">
              <table class="styled-table table-hover-row">
                <thead>
                  <tr>
                    <th style="width:60px;">选择</th>
                    <th>交易ID</th>
                    <th>资产ID</th>
                    <th>权益</th>
                    <th>数量</th>
                    <th>买家</th>
                    <th>卖家</th>
                    <th>状态</th>
                    <th>到期</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="o in filteredOrders"
                    :key="o.transaction_id + '-' + o.asset_id"
                    @click="toggleOrder(o)"
                    style="cursor:pointer"
                  >
                    <td>
                      <input type="checkbox" :checked="isPicked(o)" @change.stop="toggleOrder(o)" />
                    </td>
                    <td>{{ o.transaction_id }}</td>
                    <td>{{ o.asset_id }}</td>
                    <td>{{ o.quality || '-' }}</td>
                    <td>{{ o.quantity || '-' }}</td>
                    <td>{{ o.buyer_address }}</td>
                    <td>{{ o.seller_address }}</td>
                    <td :class="statusClass(o.status)">{{ o.status }}</td>
                    <td>{{ o.expiration_time || '-' }}</td>
                  </tr>
                  <tr v-if="orders.length===0">
                    <td colspan="9" style="color:#999">暂无订单</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="button-container">
              <button class="cancel-button" @click="orderModal.open=false">取消</button>
              <button class="confirm-button" :disabled="pickedOrders.length===0" @click="goModelStep">
                下一步（已选 {{ pickedOrders.length }} 条）
              </button>
            </div>
          </div>
        </div>

        <!-- ============ 创建虚机：弹窗② 选择模型/虚机类型 ============ -->
        <div v-if="modelModal.open" class="modal" @click.self="modelModal.open=false">
          <div class="modal-content wide-modal">
            <h3>选择计算方式（模型）与虚机类型</h3>

            <div class="form-row">
              <div class="form-group">
                <label>虚机名称</label>
                <input v-model.trim="modelModal.form.vmName" placeholder="例如：资产计算-1" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>虚机类型</label>
                <el-select v-model="modelModal.form.vmType" placeholder="请选择" style="width: 100%">
                  <el-option label="标准型 S2 (2C4G)" value="s2" />
                  <el-option label="计算增强型 C4 (4C8G)" value="c4" />
                  <el-option label="内存增强型 M8 (4C16G)" value="m8" />
                </el-select>
              </div>
              <div class="form-group">
                <label>镜像</label>
                <el-select v-model="modelModal.form.image" placeholder="请选择" style="width: 100%">
                  <el-option label="Ubuntu 22.04" value="ubuntu-22" />
                  <el-option label="CentOS 7" value="centos7" />
                  <el-option label="自定义镜像" value="custom" />
                </el-select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>计算方式（模型）</label>
                <el-select v-model="modelModal.form.model" placeholder="请选择" style="width: 100%">
                  <el-option label="隐私统计" value="privacy-stat" />
                  <el-option label="AI 推理" value="ai-infer" />
                  <el-option label="知识检索" value="rag" />
                </el-select>
              </div>
              <div class="form-group">
                <label>网络</label>
                <el-select v-model="modelModal.form.network" placeholder="请选择" style="width: 100%">
                  <el-option label="默认网络" value="default" />
                  <el-option label="隔离网络 A" value="net-a" />
                </el-select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>高级选项</label>
                <div>
                  <label style="margin-right:14px"><input type="checkbox" v-model="modelModal.form.autoStart" /> 创建后自动启动</label>
                  <label><input type="checkbox" v-model="modelModal.form.bindOrders" /> 将所选订单绑定到虚机</label>
                </div>
              </div>
            </div>

            <div class="button-container">
              <button class="cancel-button" @click="modelModal.open=false">上一步</button>
              <button class="confirm-button" :disabled="!canCreateVm" @click="createVm">
                确认创建
              </button>
            </div>
          </div>
        </div>

        <!-- ============ 打开虚机面板（四个功能） ============ -->
        <div v-if="openVmPanel" class="card">
          <div class="vm-header">
            <div class="left">
              <span>选择虚机：</span>
              <el-select v-model="activeVmId" placeholder="请选择虚机" @change="onVmChange" style="width: 260px">
                <el-option v-for="vm in vmList" :key="vm.id" :label="vm.name" :value="vm.id" />
              </el-select>
            </div>
            <div class="right">
              <el-button type="primary" plain @click="refreshVmList">刷新</el-button>
            </div>
          </div>

          <div class="vm-grid">
            <div class="vm-op" @click="sendKeyModal.open=true">
              <div class="vm-op-title">发送密钥</div>
              <div class="vm-op-desc">上传公钥/共享密钥至该虚机</div>
            </div>
            <div class="vm-op" @click="assetModal.open=true">
              <div class="vm-op-title">管理资产</div>
              <div class="vm-op-desc">把资产挂载到虚机用于计算</div>
            </div>
            <div class="vm-op" @click="computeModal.open=true">
              <div class="vm-op-title">计算</div>
              <div class="vm-op-desc">选择模型参数并执行一次计算任务</div>
            </div>
            <div class="vm-op" @click="exportModal.open=true">
              <div class="vm-op-title">导出结果</div>
              <div class="vm-op-desc">把计算结果导出为文件</div>
            </div>
          </div>
        </div>

        <!-- 发送密钥 -->
        <div v-if="sendKeyModal.open" class="modal" @click.self="sendKeyModal.open=false">
          <div class="modal-content wide-modal">
            <h3>发送密钥到虚机</h3>
            <div class="form-row">
              <div class="form-group">
                <label>公钥/密钥内容</label>
                <textarea v-model="sendKeyModal.keyText" placeholder="粘贴你的公钥或密钥..."></textarea>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>或上传文件</label>
                <input type="file" @change="onKeyFile" />
              </div>
            </div>
            <div class="button-container">
              <button class="cancel-button" @click="sendKeyModal.open=false">取消</button>
              <button class="confirm-button" :disabled="!activeVmId || (!sendKeyModal.keyText && !sendKeyModal.keyFile)" @click="sendKey">
                发送
              </button>
            </div>
          </div>
        </div>

        <!-- 管理资产 -->
        <div v-if="assetModal.open" class="modal" @click.self="assetModal.open=false">
          <div class="modal-content wide-modal">
            <h3>管理虚机资产</h3>
            <div class="toolbar">
              <el-button type="primary" plain @click="loadAttachableAssets">刷新资产列表</el-button>
            </div>
            <div class="table-container" style="max-height: 360px; overflow:auto;">
              <table class="styled-table table-hover-row">
                <thead>
                  <tr>
                    <th style="width:60px;">选择</th>
                    <th>资产名</th>
                    <th>资产ID</th>
                    <th>领域</th>
                    <th>可用权益</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="a in attachableAssets" :key="a.file_hash" @click="toggleAsset(a)">
                    <td><input type="checkbox" :checked="isAssetPicked(a)" @change.stop="toggleAsset(a)" /></td>
                    <td>{{ a.asset_name || '-' }}</td>
                    <td>{{ a.file_hash }}</td>
                    <td>{{ industryMap[a.industry] || a.industry || '-' }}</td>
                    <td>
                      <span v-if="a.can_sell_asset">所有</span>
                      <span v-if="a.can_sell_view">/查阅</span>
                      <span v-if="a.can_sell_process">/加工</span>
                      <span v-if="!a.can_sell_asset && !a.can_sell_view && !a.can_sell_process">无</span>
                    </td>
                  </tr>
                  <tr v-if="attachableAssets.length===0">
                    <td colspan="5" style="color:#999">暂无可挂载资产</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="button-container">
              <button class="cancel-button" @click="assetModal.open=false">关闭</button>
              <button class="confirm-button" :disabled="!activeVmId || pickedAssets.length===0" @click="mountAssets">
                挂载（{{ pickedAssets.length }}）
              </button>
            </div>
          </div>
        </div>

        <!-- 计算 -->
        <div v-if="computeModal.open" class="modal" @click.self="computeModal.open=false">
          <div class="modal-content wide-modal">
            <h3>执行一次计算</h3>
            <div class="form-row">
              <div class="form-group">
                <label>模型</label>
                <el-select v-model="computeForm.model" placeholder="请选择" style="width: 100%">
                  <el-option label="隐私统计" value="privacy-stat" />
                  <el-option label="AI 推理" value="ai-infer" />
                  <el-option label="知识检索" value="rag" />
                </el-select>
              </div>
              <div class="form-group">
                <label>参数</label>
                <input v-model="computeForm.params" placeholder='例如：{"k":10}' />
              </div>
            </div>
            <div class="button-container">
              <button class="cancel-button" @click="computeModal.open=false">取消</button>
              <button class="confirm-button" :disabled="!activeVmId || !computeForm.model" @click="runCompute">
                开始计算
              </button>
            </div>
          </div>
        </div>

        <!-- 导出结果 -->
        <div v-if="exportModal.open" class="modal" @click.self="exportModal.open=false">
          <div class="modal-content wide-modal">
            <h3>导出结果</h3>
            <div class="form-row">
              <div class="form-group">
                <label>导出格式</label>
                <el-select v-model="exportForm.format" placeholder="请选择" style="width: 100%">
                  <el-option label="CSV" value="csv" />
                  <el-option label="JSON" value="json" />
                  <el-option label="Excel(xlsx)" value="xlsx" />
                </el-select>
              </div>
              <div class="form-group">
                <label>文件名</label>
                <input v-model.trim="exportForm.filename" placeholder="result" />
              </div>
            </div>
            <div class="button-container">
              <button class="cancel-button" @click="exportModal.open=false">取消</button>
              <button class="confirm-button" :disabled="!activeVmId || !exportForm.format" @click="exportResult">
                导出
              </button>
            </div>
          </div>
        </div>

        <!-- 轻提示 -->
        <div v-if="isLoading" class="loading-container"><div class="spinner" /></div>
      </div>
    </div>
  </div>
</template>

<script>
/* eslint-disable vue/multi-word-component-names */
import axios from 'axios'

export default {
  name: 'DeliveryPage',
  data() {
    return {
      username: '',
      userId: '',
      isLoading: false,
       activeTab: 'createVm', // 默认高亮“创建虚机”

      // 行业映射（和你市场页一致）
      industryMap: {
        NY: '能源', DL: '电力', TZ: '碳证', JT: '交通出行', YL: '医疗健康',
        ZX: '征信', JR: '金融', SZ: '数字版权', ZD: '自动驾驶', CL: '车联网', WH: '文化', FL: '法律',
      },

      // 创建虚机 - 订单选择
      orderModal: { open: false, keyword: '', filterStatus: '', },
      orders: [],
      pickedOrders: [],

      // 创建虚机 - 模型/类型
      modelModal: {
        open: false,
        form: { vmName: '', vmType: '', image: '', model: '', network: 'default', autoStart: true, bindOrders: true }
      },

      // 打开虚机面板
      openVmPanel: false,
      vmList: [],
      activeVmId: '',

      // 发送密钥
      sendKeyModal: { open: false, keyText: '', keyFile: null },

      // 管理资产
      assetModal: { open: false },
      attachableAssets: [],
      pickedAssets: [],

      // 计算
      computeModal: { open: false },
      computeForm: { model: '', params: '' },

      // 导出
      exportModal: { open: false },
      exportForm: { format: '', filename: 'result' },
    }
  },
  computed: {
    filteredOrders() {
      let list = this.orders
      if (this.orderModal.filterStatus) {
        list = list.filter(o => o.status === this.orderModal.filterStatus)
      }
      if (this.orderModal.keyword) {
        const k = this.orderModal.keyword.trim().toLowerCase()
        list = list.filter(o =>
          String(o.transaction_id).toLowerCase().includes(k) ||
          String(o.asset_id).toLowerCase().includes(k)
        )
      }
      return list
    },
    canCreateVm() {
      const f = this.modelModal.form
      return f.vmName && f.vmType && f.image && f.model
    }
  },
  methods: {

    setActiveTab(tab) {
    this.activeTab = tab
  },
    // ========== 通用 ==========
    parseJwt(token) {
      const base64Url = token.split('.')[1]
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
      }).join(''))
      return JSON.parse(jsonPayload)
    },

    async initUser() {
      const token = localStorage.getItem('token')
      if (!token) return
      const payload = this.parseJwt(token)
      this.username = decodeURIComponent(payload.username)
      // 拉 userId
      const r = await axios.post('http://10.112.47.214:3000/api/get-user-id', { username: this.username })
      this.userId = String(r.data.id || '')
    },

    // ========== 顶部按钮 ==========
    openContractTip() {
      this.$message?.info('此处可放合同/免责声明弹窗，确认后继续。')
    },

    async openCreateVmFlow() {
      if (!this.userId) await this.initUser()
      await this.loadOrders()
      this.orderModal.open = true
    },

    // ========== 订单收集 ==========
    async getAllCertAddresses() {
      const res = []
      const orgs = [
        { org: 'wx-org1.chainmaker.org', api: 'get-certificates' },
        { org: 'wx-org2.chainmaker.org', api: 'get-certificates2' },
      ]
      for (const { org, api } of orgs) {
        try {
          const r = await axios.post(`http://10.112.47.214:3000/api/${api}`, { userId: this.userId })
          const certs = r.data.certificates || []
          for (const c of certs) {
            const certPath = `/home/super/r/GoSDK/crypto-config/${org}/user/${c.cert}/${c.cert}.sign.crt`
            const addrRes = await axios.post('http://10.112.47.214:9092/cert-to-addr', { cert_path: certPath })
            const addr = addrRes?.data?.ethereum?.address
            if (addr) res.push(addr)
          }
        } catch (e) { console.warn('证书或地址获取失败', e) }
      }
      return [...new Set(res)]
    },

    async loadOrders() {
      try {
        this.isLoading = true
        const addrs = await this.getAllCertAddresses()
        const all = []
        for (const a of addrs) {
          const r = await axios.get(`http://10.112.47.214:3000/api/buyer-transaction-status/${a}`)
          ;(r.data.transactions || []).forEach(t => all.push(t))
        }
        // 只保留与创建虚机相关的订单（通常已确认）
        this.orders = all.sort((a,b)=> (b.transaction_id||0)-(a.transaction_id||0))
        this.pickedOrders = []
      } catch (e) {
        console.error('加载订单失败', e)
        this.orders = []
      } finally {
        this.isLoading = false
      }
    },

    toggleOrder(o) {
      const i = this.pickedOrders.findIndex(x => x.transaction_id === o.transaction_id)
      if (i >= 0) this.pickedOrders.splice(i, 1)
      else this.pickedOrders.push(o)
    },
    isPicked(o) { return this.pickedOrders.some(x => x.transaction_id === o.transaction_id) },
    statusClass(s) {
      return {
        'green-text': s === '已确认',
        'yellow-text': s === '待确认',
        'red-text': s === '已拒绝'
      }
    },
    goModelStep() {
      this.orderModal.open = false
      this.modelModal.open = true
    },

    async createVm() {
      try {
        this.isLoading = true
        const payload = {
          name: this.modelModal.form.vmName,
          vmType: this.modelModal.form.vmType,
          image: this.modelModal.form.image,
          model: this.modelModal.form.model,
          network: this.modelModal.form.network,
          autoStart: this.modelModal.form.autoStart ? 1 : 0,
          bindOrders: this.modelModal.form.bindOrders ? 1 : 0,
          orders: this.pickedOrders.map(o => ({
            transaction_id: o.transaction_id,
            asset_id: o.asset_id,
            buyer_address: o.buyer_address,
            seller_address: o.seller_address
          })),
          userId: this.userId
        }
        console.log('[创建虚机] 请求参数 =>', payload)

        // TODO：把这里换成你们真实创建接口
        const r = await axios.post('http://10.112.47.214:3000/api/vm/create', payload)

        this.$message?.success('虚机创建成功')
        this.modelModal.open = false
        this.openVmPanel = true
        await this.refreshVmList()
        // 选中新建的虚机（如果接口返回 id/name）
        if (r?.data?.vmId) this.activeVmId = r.data.vmId
      } catch (e) {
        console.error('创建虚机失败', e)
        this.$message?.error('创建虚机失败')
      } finally {
        this.isLoading = false
      }
    },

    // ========== 打开虚机面板 ==========
    async refreshVmList() {
      try {
        const r = await axios.get('http://10.112.47.214:3000/api/vm/list', { params: { userId: this.userId } })
        this.vmList = r.data?.vms || []
        if (!this.activeVmId && this.vmList.length) this.activeVmId = this.vmList[0].id
      } catch (e) {
        console.error('获取虚机列表失败', e)
        this.vmList = []
      }
    },
    onVmChange() {},

    // 发送密钥
    onKeyFile(e) { this.sendKeyModal.keyFile = e.target.files?.[0] || null },
    async sendKey() {
      try {
        const form = new FormData()
        form.append('vmId', this.activeVmId)
        if (this.sendKeyModal.keyText) form.append('keyText', this.sendKeyModal.keyText)
        if (this.sendKeyModal.keyFile) form.append('keyFile', this.sendKeyModal.keyFile)
        await axios.post('http://10.112.47.214:3000/api/vm/send-key', form)
        this.$message?.success('密钥发送成功')
        this.sendKeyModal.open = false
        this.sendKeyModal.keyText = ''
        this.sendKeyModal.keyFile = null
      } catch (e) {
        console.error('发送密钥失败', e)
        this.$message?.error('发送密钥失败')
      }
    },

    // 管理资产
    async loadAttachableAssets() {
      try {
        const [a1, a2] = await Promise.all([
          axios.get('http://10.112.47.214:3000/api/available-assets'),
          axios.get('http://10.112.47.214:3000/api/resalable-assets')
        ])
        this.attachableAssets = [...(a1.data||[]), ...(a2.data||[])]
        this.pickedAssets = []
      } catch (e) {
        console.error('获取可挂载资产失败', e)
        this.attachableAssets = []
      }
    },
    toggleAsset(a) {
      const i = this.pickedAssets.findIndex(x => x.file_hash === a.file_hash)
      if (i >= 0) this.pickedAssets.splice(i, 1)
      else this.pickedAssets.push(a)
    },
    isAssetPicked(a) { return this.pickedAssets.some(x => x.file_hash === a.file_hash) },
    async mountAssets() {
      try {
        const payload = {
          vmId: this.activeVmId,
          assets: this.pickedAssets.map(a => a.file_hash)
        }
        await axios.post('http://10.112.47.214:3000/api/vm/mount-assets', payload)
        this.$message?.success('已挂载到虚机')
        this.assetModal.open = false
      } catch (e) {
        console.error('挂载资产失败', e)
        this.$message?.error('挂载资产失败')
      }
    },

    // 计算
    async runCompute() {
      try {
        const payload = {
          vmId: this.activeVmId,
          model: this.computeForm.model,
          params: this.computeForm.params
        }
        await axios.post('http://10.112.47.214:3000/api/vm/compute', payload)
        this.$message?.success('计算任务已提交')
        this.computeModal.open = false
      } catch (e) {
        console.error('提交计算失败', e)
        this.$message?.error('提交计算失败')
      }
    },

    // 导出
    async exportResult() {
      try {
        const payload = {
          vmId: this.activeVmId,
          format: this.exportForm.format,
          filename: this.exportForm.filename || 'result'
        }
        const r = await axios.post('http://10.112.47.214:3000/api/vm/export', payload, { responseType: 'blob' })
        // 触发下载
        const url = URL.createObjectURL(new Blob([r.data]))
        const a = document.createElement('a')
        a.href = url
        a.download = `${payload.filename}.${payload.format}`
        a.click()
        URL.revokeObjectURL(url)
        this.$message?.success('导出成功')
        this.exportModal.open = false
      } catch (e) {
        console.error('导出失败', e)
        this.$message?.error('导出失败')
      }
    }
  },
  async mounted() {
    await this.initUser()
  }
}
</script>

<style scoped>
/* 保留原有交付界面布局和风格 */
.content { padding: 20px; }
.title { margin: 0; padding: 10px 0 0 30px; font-size: 24px; color: #333; }
.actions { display:flex; gap:12px; margin: 20px 30px; }
.action-btn {
  padding: 10px 18px;
  border: 1px solid #ddd;
  background:#f5f6fa;
  border-radius: 6px;
  cursor: pointer;
}
.action-btn.primary { background:#007bff; color:#fff; border-color:#007bff; }
.card {
  background:#fff;
  border-radius:8px;
  margin: 20px 30px;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0,0,0,.06);
}

.vm-header { display:flex; justify-content: space-between; align-items:center; margin-bottom: 10px; }
.vm-grid { display:grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.vm-op {
  background:#f9fafb;
  border:1px solid #eee;
  border-radius:8px;
  padding:16px;
  cursor:pointer;
}
.vm-op:hover { background:#eef5ff; }
.vm-op-title { font-weight: 600; margin-bottom: 6px; }
.vm-op-desc { color:#666; font-size: 13px; }

.toolbar { display:flex; align-items:center; gap:8px; margin:10px 0 14px; }
.table-hover-row tbody tr:hover { background-color:#eef5ff; }

.green-text { color: #28a745; }
.yellow-text { color: #ffc107; }
.red-text { color: #dc3545; }

/* modal、spinner */
.modal {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,.45);
  display:flex;
  align-items:center;
  justify-content:center;
  z-index:1000;
}
.modal-content {
  background:#fff;
  border-radius:8px;
  padding:18px;
  width: 600px;
  max-width:90%;
}
.wide-modal { width: 720px; }
.form-row { display:flex; gap:16px; margin: 12px 0; }
.form-group { flex:1; display:flex; flex-direction:column; }
.form-group label { margin-bottom:6px; color:#333; }
.form-group input, .form-group textarea {
  padding:10px;
  border:1px solid #ddd;
  border-radius:6px;
}
.form-group textarea { min-height: 90px; resize: vertical; }

.button-container {
  display:flex;
  justify-content:flex-end;
  gap:12px;
  margin-top: 12px;
}
.confirm-button {
  background:#007bff;
  color:#fff;
  border:none;
  padding:10px 16px;
  border-radius:6px;
  cursor:pointer;
}
.cancel-button {
  background:#f5f6fa;
  color:#333;
  border:1px solid #ddd;
  padding:10px 16px;
  border-radius:6px;
  cursor:pointer;
}

.loading-container {
  position: fixed;
  right: 24px;
  bottom: 24px;
}
.spinner {
  width: 36px;
  height: 36px;
  border: 4px solid rgba(0,0,0,.1);
  border-top-color: #007bff;
  border-radius:50%;
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* === 关键修改，保证侧边栏撑满、右侧自适应 === */
:root {
  --header-height: 60px;
  --sidebar-width: 220px;
}

.delivery {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: #F5F6FA;
}

.main-content {
  display: flex; /* 让右侧内容填满剩余空间 */
  flex: 1;
  background: #F5F6FA;
  min-height: calc(100vh - var(--header-height));
}

:deep(.app-sidebar) {
  position: sticky;
  top: var(--header-height);
  height: calc(100vh - var(--header-height)); /* 保证侧边栏满高 */
  flex-shrink: 0;
  width: var(--sidebar-width);
  background: #1f2329;
}

.content {
  flex: 1;
  padding: 20px;
  background: #F5F6FA;
}

:global(html, body, #app) {
  height: 100%;
}



.action-btn {
  padding: 10px 18px;
  border: 1px solid #ddd;
  background:#fff; /* 默认白色背景 */
  border-radius: 6px;
  cursor: pointer;
  color: #333;
  transition: all 0.2s ease;
}
.action-btn:hover {
  background: #f0f0f0;
}
.action-btn.active {
  background:#007bff;
  color:#fff;
  border-color:#007bff;
}

</style>
