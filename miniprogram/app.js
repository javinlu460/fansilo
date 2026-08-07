// app.js
const api = require('./services/apiService');

App({
  onLaunch() {
    // 自动登录
    this.login();
  },

  /**
   * 微信登录流程
   * 1. 调用 wx.login() 获取 code
   * 2. 将 code 发送到后端换取 JWT Token
   * 3. 保存 Token 和用户信息到本地缓存
   * @returns {Promise<Object>} 登录结果
   */
  login() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: (loginRes) => {
          if (!loginRes.code) {
            console.error('[app] wx.login 失败', loginRes);
            reject(new Error('wx.login 失败'));
            return;
          }

          api.login(loginRes.code)
            .then(res => {
              const data = res.data;
              // 保存 Token
              wx.setStorageSync('token', data.token);
              // 保存用户信息
              const userInfo = {
                userId: data.userId,
                nickName: data.nickName,
                avatarUrl: data.avatarUrl
              };
              wx.setStorageSync('userInfo', userInfo);
              this.globalData.userInfo = userInfo;
              console.log('[app] 登录成功, userId:', data.userId);
              resolve(data);
            })
            .catch(err => {
              console.error('[app] 登录失败', err);
              reject(err);
            });
        },
        fail: (err) => {
          console.error('[app] wx.login 调用失败', err);
          reject(err);
        }
      });
    });
  },

  /**
   * 获取当前登录用户信息（优先从缓存读取）
   */
  getUserInfo() {
    if (this.globalData.userInfo) {
      return this.globalData.userInfo;
    }
    return wx.getStorageSync('userInfo') || null;
  },

  /**
   * 检查是否已登录
   */
  isLoggedIn() {
    return !!wx.getStorageSync('token');
  },

  globalData: {
    userInfo: null,
    subscriptionStatus: null
  }
});
