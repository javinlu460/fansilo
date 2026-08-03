App({
  onLaunch() {
    // 初始化云开发环境
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        // env 参数说明：
        // env 参数决定接下来小程序的云函数、云存储、云数据库等云开发能力的默认环境
        // 请填写您的云开发环境 ID，可在微信开发者工具 - 云开发控制台查看
        env: 'your-env-id', // TODO: 替换为您的云开发环境 ID
        traceUser: true // 是否在将用户访问记录到用户管理中
      });
      console.log('云开发环境初始化完成');
    }
  },
  globalData: {
    // 用户订阅状态缓存
    subscriptionStatus: null
  }
});

