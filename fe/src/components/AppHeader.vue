<template>
  
  <el-menu
    :default-active="activeIndex"
    class="el-menu-demo"
    mode="horizontal"
    :ellipsis="false"
    @select="handleSelect"
  >
    <el-menu-item index="0">
      <router-link to="/home" style="font-size: 1.3em;">
        <!-- 展示svg图片 -->
      <img src="@/assets/logo2.svg" alt="Logo" style="height:105px; margin-left: -100px;" />
      </router-link>
    </el-menu-item>

    <el-menu-item index="1">
      <div class="search-box">
        <input type="text" placeholder="Search" />
      </div>  
    </el-menu-item>

    <el-menu-item index="2">
      <router-link to="/chain-registration">上链登记</router-link>
    </el-menu-item>

    <el-menu-item index="3">
      <router-link to="/asset-management2">资产管理</router-link>
    </el-menu-item>

    <el-menu-item index="4">
      <router-link to="/market">交易市场</router-link>
    </el-menu-item>

    <el-menu-item index="5">
      <router-link to="/delivery">交付</router-link>
    </el-menu-item>

    <el-menu-item index="6">
       <router-link to="/user-center">个人中心</router-link>
    </el-menu-item>
    
    <el-sub-menu index="7" class="user-info">
      <template #title>欢迎, {{ username }} (ID: {{ userId }})</template>
      <el-menu-item index="2-1" @click="logout">登出</el-menu-item>
    </el-sub-menu>
    
  </el-menu>
<!--   
  <header class="app-header">
    <div class="left-section">
      <div class="logo">
         <HeaderLogo />
         
      </div>
    </div>
    <div class="user-info">
      欢迎, {{ username }} (ID: {{ userId }})
      <button @click="logout">登出</button> 
      
    </div>
  </header> -->
</template>

<script>

// import axios from 'axios';
// import { mapState, mapMutations } from 'vuex';
export default {
  name: 'AppHeader',
  data() {
    return {
      loading: true, // 增加一个 loading 状态来控制初始渲染
      isAdminVisible: false // 控制是否显示管理员链接，初始为 false
    }
  },
  props: {
    username: {
      type: String,
      required: true
    },
    userId: {
      type: String,
      required: true
    }
  },
  components: {
  },
  methods: {
    logout() {
      localStorage.removeItem('token');
      this.$router.push('/login');
    }
  }
}
</script>

<style scoped>
.el-menu--horizontal > .el-menu-item:nth-child(1) {
  margin-right: auto;
}

* {
  text-decoration: none;
}
.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.left-section {
  display: flex;
  align-items: center;
}

.logo {
  font-size: 24px;
  font-weight: bold;
  width: 60px;
  height: 60px;
}

.search-box {
  margin-left: 30px; /* 确保与侧边栏宽度对齐 */
  background-color: #F5F6FA;
  border-radius: 4px;
  display: flex;
  align-items: center;
  padding: 5px 10px;
}

.search-box input {
  width: 300px; /* 搜索框宽度 */
  padding: 5px 10px;
  font-size: 16px;
  border: none;
  background-color: #F5F6FA;
  outline: none;
}

.search-box::before {
  content: "";
  display: block;
  width: 20px;
  height: 20px;
  background-image: url('@/assets/car_search_icon.png'); /* 引用正确的路径 */
  background-size: contain;
  background-repeat: no-repeat;
  margin-right: 10px;
}

.user-info {
  display: flex;
  align-items: center;
}

.user-info button {
  margin-left: 20px;
  padding: 5px 10px;
  font-size: 16px;
  border: none;
  background-color: #007bff;
  color: white;
  border-radius: 4px;
  cursor: pointer;
}
</style>
