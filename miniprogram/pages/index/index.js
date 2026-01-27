// pages/index/index.js
Page({
  onLoad() {
    // 页面加载
  },
  onReady() {
    // 页面渲染完成
  },
  onShow() {
    // 页面显示
  },
  onHide() {
    // 页面隐藏
  },
  onUnload() {
    // 页面卸载
  },
  onShareAppMessage() {
    return {
      title: '烦恼太多？快来用粉碎机把它们全部粉碎！✨',
      path: '/pages/index/index',
      imageUrl: '/assets/share-cover.png' // 如果有封面图的话
    }
  },
  onShareTimeline() {
    return {
      title: '这一刻，让烦恼随风而去 🍃',
      query: 'from=timeline'
    }
  }
});
