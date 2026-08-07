// pages/records/index.js
const api = require('../../services/apiService');

Page({
  data: {
    records: [],
    loading: true,
    firstLoad: true,
    page: 1,
    pageSize: 20,
    hasMore: true,
    total: 0,
    emotionMap: {
      anxiety: '焦虑',
      anger: '愤怒',
      sadness: '低落'
    },
    emotionColorMap: {
      anxiety: '#f59e0b',
      anger: '#ef4444',
      sadness: '#6366f1'
    }
  },

  onLoad() {
    this.loadRecords();
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.setData({ page: 1, records: [], hasMore: true });
    this.loadRecords().then(() => {
      wx.stopPullDownRefresh();
    }).catch(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 触底加载更多
  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadRecords();
    }
  },

  // 加载记录列表
  async loadRecords() {
    if (this.data.loading && this.data.page > 1) return;

    this.setData({ loading: true });

    try {
      const res = await api.getRecords(this.data.page, this.data.pageSize);
      const { list = [] } = res.data || {};

      // 格式化记录
      const emotionMap = this.data.emotionMap;
      const processedList = list.map(item => ({
        ...item,
        emotionLabel: emotionMap[item.emotion] || item.emotion,
        emotionColor: this.data.emotionColorMap[item.emotion] || '#667eea',
        timeStr: this.formatTime(item.createTime || item.createdAt)
      }));

      if (this.data.page === 1) {
        this.setData({
          records: processedList,
          loading: false,
          firstLoad: false,
          hasMore: res.data.hasMore,
          total: res.data.total
        });
      } else {
        this.setData({
          records: [...this.data.records, ...processedList],
          page: this.data.page + 1,
          hasMore: res.data.hasMore,
          loading: false,
          total: res.data.total
        });
      }
    } catch (err) {
      console.error('加载记录失败:', err);
      this.setData({ loading: false, firstLoad: false });
    }
  },

  // 左滑删除
  async onDelete(e) {
    const { id } = e.currentTarget.dataset;
    wx.showModal({
      title: '确认删除',
      content: '确定删除这条记录吗？',
      confirmColor: '#ef4444',
      success: async (res) => {
        if (res.confirm) {
          try {
            await api.deleteRecord(id);
            wx.showToast({ title: '删除成功', icon: 'success' });
            // 从列表中移除
            const records = this.data.records.filter(r => r._id !== id);
            this.setData({
              records,
              total: this.data.total - 1
            });
          } catch (err) {
            console.error('删除记录失败:', err);
          }
        }
      }
    });
  },

  // 格式化时间
  formatTime(timeStr) {
    if (!timeStr) return '';
    const date = new Date(timeStr);
    if (isNaN(date.getTime())) return '';
    const now = new Date();
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHour = Math.floor(diffMs / 3600000);
    const diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return '刚刚';
    if (diffMin < 60) return `${diffMin}分钟前`;
    if (diffHour < 24) return `${diffHour}小时前`;
    if (diffDay < 7) return `${diffDay}天前`;

    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    if (date.getFullYear() === now.getFullYear()) {
      return `${month}-${day}`;
    }
    return `${date.getFullYear()}-${month}-${day}`;
  },

  // 跳转首页
  goHome() {
    wx.switchTab({ url: '/pages/index/index' });
  }
});
