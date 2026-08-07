// pages/mine/index.js
const api = require('../../services/apiService');

Page({
  data: {
    userInfo: {
      avatarUrl: '',
      nickName: '游客',
      desc: '让烦恼随风而去 🍃'
    },
    stats: {
      totalShredded: 0,
      daysUsed: 0,
      totalRelief: 0
    },
    // 订阅状态
    subscription: {
      status: 'none',    // none | active | expired
      planName: '',
      daysLeft: 0,
      expireAt: ''
    },
    loading: true
  },

  onLoad() {
    this.loadUserInfo();
    this.loadAllData();
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadUserInfo();
    this.loadAllData();
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadAllData().then(() => {
      wx.stopPullDownRefresh();
    }).catch(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 加载所有云端数据
  async loadAllData() {
    this.setData({ loading: true });
    try {
      // 并行请求统计和订阅状态
      const [statsRes, subRes] = await Promise.allSettled([
        api.getStats(),
        api.checkSubscription()
      ]);

      // 更新统计数据
      if (statsRes.status === 'fulfilled' && statsRes.value.data) {
        const s = statsRes.value.data;
        this.setData({
          stats: {
            totalShredded: s.totalShredded || 0,
            daysUsed: s.daysUsed || 0,
            totalRelief: s.totalRelief || 0
          }
        });
        // 同步到本地缓存作为离线备用
        wx.setStorageSync('totalShredded', s.totalShredded || 0);
        wx.setStorageSync('totalRelief', s.totalRelief || 0);
      } else {
        // 云端失败时读取本地缓存
        this.loadStatsFromLocal();
      }

      // 更新订阅状态
      if (subRes.status === 'fulfilled' && subRes.value.data) {
        const sub = subRes.value.data;
        this.setData({
          subscription: {
            status: sub.status || 'none',
            planName: sub.planName || '',
            daysLeft: sub.daysLeft || 0,
            expireAt: sub.expireAt || ''
          }
        });
        // 缓存到全局
        getApp().globalData.subscriptionStatus = sub;
      }
    } catch (err) {
      console.warn('[mine] 加载云端数据失败，使用本地缓存', err);
      this.loadStatsFromLocal();
    } finally {
      this.setData({ loading: false });
    }
  },

  // 加载用户信息
  loadUserInfo() {
    // 优先从 app.globalData 获取，其次从本地缓存
    const app = getApp();
    const userInfo = app.getUserInfo() || wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({
        userInfo: {
          avatarUrl: userInfo.avatarUrl || '',
          nickName: userInfo.nickName || '游客',
          desc: '让烦恼随风而去 🍃'
        }
      });
    }
  },

  // 从本地缓存加载统计数据（备用）
  loadStatsFromLocal() {
    const totalShredded = wx.getStorageSync('totalShredded') || 0;
    const firstUseDate = wx.getStorageSync('firstUseDate');
    const totalRelief = wx.getStorageSync('totalRelief') || 0;

    let daysUsed = 0;
    if (firstUseDate) {
      const diffTime = Date.now() - new Date(firstUseDate).getTime();
      daysUsed = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }

    this.setData({
      stats: { totalShredded, daysUsed, totalRelief }
    });
  },

  // 跳转到我的记录
  onMyRecords() {
    wx.navigateTo({ url: '/pages/records/index' });
  },

  // 跳转到订阅中心
  onSubscription() {
    wx.navigateTo({ url: '/pages/subscription/index' });
  },

  // 续费/订阅操作
  async onRenew() {
    wx.navigateTo({ url: '/pages/subscription/index' });
  },

  // 取消订阅
  async onCancelSub() {
    wx.showModal({
      title: '确认取消',
      content: '取消后当前订阅到期前仍可使用，到期后需重新订阅。确定取消吗？',
      confirmColor: '#ef4444',
      success: async (res) => {
        if (res.confirm) {
          try {
            await api.cancelSubscription();
            wx.showToast({ title: '已取消自动续费', icon: 'success' });
            this.loadAllData();
          } catch (err) {
            console.error('取消订阅失败', err);
          }
        }
      }
    });
  },

  // 我的收藏
  onMyFavorites() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  // 设置
  onSettings() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  // 关于我们
  onAbout() {
    wx.showModal({
      title: '关于我们',
      content: '解压空间 - 让烦恼随风而去\n\n一个帮助你释放压力、粉碎烦恼的温暖小程序。\n\n版本：1.0.0',
      showCancel: false,
      confirmText: '知道了'
    });
  },

  // 意见反馈
  onFeedback() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onShareAppMessage() {
    return {
      title: '我在这里找到了内心的平静 ✨',
      path: '/pages/index/index'
    };
  },

  onShareTimeline() {
    return {
      title: '解压空间 - 让烦恼随风而去 🍃'
    };
  }
});
