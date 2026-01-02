<script>
export default {
  name: 'HeaderLogo',
};
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
  <defs>
    <!-- 渐变色定义 -->
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0066ff;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#00ccff;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#00ccff;stop-opacity:0.8" />
      <stop offset="100%" style="stop-color:#0066ff;stop-opacity:0.8" />
    </linearGradient>
  </defs>
  
  <!-- 背景圆形 -->
  <circle cx="200" cy="200" r="190" fill="none" stroke="url(#grad1)" stroke-width="2" opacity="0.3"/>
  
  <!-- 区块链方块组 - 形成环形 -->
  <g id="blockchain-ring">
    <!-- 上方区块 -->
    <rect x="185" y="60" width="30" height="30" fill="url(#grad1)" rx="4">
      <animate attributeName="opacity" values="1;0.5;1" dur="2s" repeatCount="indefinite"/>
    </rect>
    
    <!-- 右上区块 -->
    <rect x="270" y="100" width="30" height="30" fill="url(#grad1)" rx="4">
      <animate attributeName="opacity" values="0.5;1;0.5" dur="2s" repeatCount="indefinite"/>
    </rect>
    
    <!-- 右方区块 -->
    <rect x="310" y="185" width="30" height="30" fill="url(#grad1)" rx="4">
      <animate attributeName="opacity" values="1;0.5;1" dur="2s" repeatCount="indefinite"/>
    </rect>
    
    <!-- 右下区块 -->
    <rect x="270" y="270" width="30" height="30" fill="url(#grad1)" rx="4">
      <animate attributeName="opacity" values="0.5;1;0.5" dur="2s" repeatCount="indefinite"/>
    </rect>
    
    <!-- 下方区块 -->
    <rect x="185" y="310" width="30" height="30" fill="url(#grad1)" rx="4">
      <animate attributeName="opacity" values="1;0.5;1" dur="2s" repeatCount="indefinite"/>
    </rect>
    
    <!-- 左下区块 -->
    <rect x="100" y="270" width="30" height="30" fill="url(#grad1)" rx="4">
      <animate attributeName="opacity" values="0.5;1;0.5" dur="2s" repeatCount="indefinite"/>
    </rect>
    
    <!-- 左方区块 -->
    <rect x="60" y="185" width="30" height="30" fill="url(#grad1)" rx="4">
      <animate attributeName="opacity" values="1;0.5;1" dur="2s" repeatCount="indefinite"/>
    </rect>
    
    <!-- 左上区块 -->
    <rect x="100" y="100" width="30" height="30" fill="url(#grad1)" rx="4">
      <animate attributeName="opacity" values="0.5;1;0.5" dur="2s" repeatCount="indefinite"/>
    </rect>
  </g>
  
  <!-- 连接线 - 表示网络连接 -->
  <g stroke="url(#grad2)" stroke-width="2" fill="none" opacity="0.6">
    <line x1="200" y1="90" x2="285" y2="115"/>
    <line x1="285" y1="130" x2="325" y2="200"/>
    <line x1="325" y1="200" x2="285" y2="285"/>
    <line x1="285" y1="285" x2="200" y2="325"/>
    <line x1="200" y1="325" x2="115" y2="285"/>
    <line x1="115" y1="285" x2="75" y2="200"/>
    <line x1="75" y1="200" x2="115" y2="115"/>
    <line x1="115" y1="115" x2="200" y2="90"/>
  </g>
  
  <!-- 中心车辆图标 -->
  <g id="vehicle">
    <!-- 车身 -->
    <path d="M 150 190 L 160 170 L 180 160 L 220 160 L 240 170 L 250 190 L 250 210 L 150 210 Z" 
          fill="url(#grad1)" stroke="#0066ff" stroke-width="3"/>
    
    <!-- 车窗 -->
    <rect x="165" y="170" width="30" height="20" fill="#ffffff" opacity="0.7" rx="2"/>
    <rect x="205" y="170" width="30" height="20" fill="#ffffff" opacity="0.7" rx="2"/>
    
    <!-- 车轮 -->
    <circle cx="170" cy="210" r="12" fill="#0066ff" stroke="#00ccff" stroke-width="2"/>
    <circle cx="230" cy="210" r="12" fill="#0066ff" stroke="#00ccff" stroke-width="2"/>
    <circle cx="170" cy="210" r="6" fill="#ffffff"/>
    <circle cx="230" cy="210" r="6" fill="#ffffff"/>
    
    <!-- 前灯 -->
    <circle cx="248" cy="195" r="3" fill="#00ccff">
      <animate attributeName="opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite"/>
    </circle>
  </g>
  
  <!-- 数据流动效果 - 围绕车辆的粒子 -->
  <g id="data-flow">
    <circle cx="200" cy="140" r="3" fill="#00ccff" opacity="0.8">
      <animateTransform attributeName="transform" type="rotate" from="0 200 200" to="360 200 200" dur="4s" repeatCount="indefinite"/>
    </circle>
    <circle cx="260" cy="200" r="3" fill="#0066ff" opacity="0.8">
      <animateTransform attributeName="transform" type="rotate" from="0 200 200" to="360 200 200" dur="4s" repeatCount="indefinite"/>
    </circle>
    <circle cx="200" cy="260" r="3" fill="#00ccff" opacity="0.8">
      <animateTransform attributeName="transform" type="rotate" from="0 200 200" to="360 200 200" dur="4s" repeatCount="indefinite"/>
    </circle>
    <circle cx="140" cy="200" r="3" fill="#0066ff" opacity="0.8">
      <animateTransform attributeName="transform" type="rotate" from="0 200 200" to="360 200 200" dur="4s" repeatCount="indefinite"/>
    </circle>
  </g>
  
  <!-- 文字 -->
  <text x="200" y="365" font-family="Microsoft YaHei, SimHei, Arial, sans-serif" font-size="24" font-weight="bold" fill="url(#grad1)" text-anchor="middle">
    自动驾驶数字资产流通
  </text>
  
  <text x="200" y="385" font-family="Microsoft YaHei, Arial, sans-serif" font-size="12" fill="#0066ff" text-anchor="middle" opacity="0.8">
    AUTONOMOUS DRIVING DIGITAL ASSET CIRCULATION
  </text>
</svg>
</template>