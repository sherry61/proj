module.exports = { 
  devServer: {
    port: 8085, 
    proxy: {

      // 代理 /api/ca 请求
      '/api/ca': {
        target: 'http://10.112.47.214:8090',
        changeOrigin: true,
        pathRewrite: {
          '^/api/ca': '/api/ca'
        },
        secure: false
      },

      // 通用代理 /api 请求到 8080 端口
      '/api': {
        target: 'http://10.112.47.214:8080',
        changeOrigin: true,
        pathRewrite: {
          '^/api': '/api'
        }
      },

      // 代理 /generate 请求到 9081 端口
      '/generate': {
        target: 'http://10.112.47.214:9081',
        changeOrigin: true,
        pathRewrite: {
          '^/generate': '/generate'
        },
        secure: false
      }
    }
  }
};
