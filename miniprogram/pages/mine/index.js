// pages/mine/index.js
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
    }
  },

  onLoad() {
    this.loadUserInfo();
    this.loadStats();
  },

  onShow() {
    // 每次显示页面时刷新统计数据
    this.loadStats();
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({ userInfo });
    }
  },

  // 加载统计数据
  loadStats() {
    const totalShredded = wx.getStorageSync('totalShredded') || 0;
    const firstUseDate = wx.getStorageSync('firstUseDate');
    const totalRelief = wx.getStorageSync('totalRelief') || 0;
    
    let daysUsed = 0;
    if (firstUseDate) {
      const diffTime = Date.now() - new Date(firstUseDate).getTime();
      daysUsed = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }

    this.setData({
      stats: {
        totalShredded,
        daysUsed,
        totalRelief
      }
    });
  },

  // 我的记录
  onMyRecords() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
  },

  // 我的收藏
  onMyFavorites() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
  },

  // 设置
  onSettings() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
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
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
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
