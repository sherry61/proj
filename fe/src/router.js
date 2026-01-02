import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import ChainRegistrationView from '@/views/ChainRegistrationView.vue'
import ValuationPricingView from '@/views/ValuationPricingView.vue'
import AssetManagementView from '@/views/AssetManagementView.vue'
import AssetManagementView2 from '@/views/AssetManagementView2.vue'
// import MarketView from '@/views/MarketView.vue'
import MarketList from '@/views/MarketList.vue'
import MarketDetails from '@/views/MarketDetails.vue'
import PermissionManagementView from '@/views/PermissionManagementView.vue'
import AdminDashboard from '@/views/AdminDashboard.vue'
import Login from '@/views/Login.vue'
import Register from '@/views/Register.vue'
import UserManagement from './views/UserManagement.vue' 
import UserCenter from './views/UserCenter.vue'
import AssetPictureView from './views/AssetPictureView.vue'
import AssetDetail from './views/AssetDetail.vue'
import DeliveryPage from './views/Delivery.vue'
import CarMarketView from './views/CarMarketView.vue' 

const routes = [
  //{ path: '/', component: HomeView },
  { path: '/', redirect: '/login' },
  { path: '/home', name: 'Home', component: HomeView, meta: { requiresAuth: true } },
  { path: '/login', component: Login, name: 'Login' , meta: { hideHeader: true } },
  { path: '/register', component: Register, name: 'Register' , meta: { hideHeader: true } },
  { path: '/chain-registration', component: ChainRegistrationView, meta: { requiresAuth: true } },
  { path: '/valuation-pricing', component: ValuationPricingView, meta: { requiresAuth: true } },
  { path: '/asset-management', component: AssetManagementView, meta: { requiresAuth: true } },
  { path: '/asset-management2', component: AssetManagementView2, meta: { requiresAuth: true } },
  { path: '/market', component: CarMarketView, meta: { requiresAuth: true } },
  { path: '/market/list', component: MarketList, meta: { requiresAuth: true } },
  { path: '/market/details', component: MarketDetails, meta: { requiresAuth: true } },
  { path: '/permission-management', component: PermissionManagementView, meta: { requiresAuth: true } },
  { path: '/admin-dashboard', component: AdminDashboard, meta: { requiresAuth: true } },
  { path: '/user-management', component: UserManagement, meta: { requiresAuth: true } },
  { path: '/user-center', component:UserCenter, meta: { requiresAuth: true } },
  { path: '/asset-picture', component: AssetPictureView, meta: { requiresAuth: true } },
  { path: '/asset/:id', name: 'AssetDetail', component: AssetDetail, meta: { requiresAuth: true }, props: true },
  { path: '/delivery', name: 'DeliveryPage', component: DeliveryPage, meta: { requiresAuth: true }},
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 在 router.js 中添加路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  
  if (to.matched.some(record => record.meta.requiresAuth)) {
    // 需要登录的页面
    if (!token) {
      next({ name: 'Login' }); // 如果没有 token，跳转到登录页
    } else {
      next(); // 继续导航
    }
  } else {
    next(); // 继续导航
  }
});



export default router
