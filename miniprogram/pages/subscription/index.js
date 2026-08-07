// pages/subscription/index.js
const api = require('../../services/apiService');

Page({
  data: {
    plans: [],
    privileges: [],
    selectedPlan: 'monthly',
    subscription: {
      status: 'none',
      planName: '',
      daysLeft: 0
    },
    paying: false,
    loading: true
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    // 每次显示刷新订阅状态
    this.loadSubscriptionStatus();
  },

  // 加载页面数据
  async loadData() {
    this.setData({ loading: true });
    try {
      // 并行加载套餐列表和订阅状态
      const [plansRes, subRes] = await Promise.allSettled([
        api.getPlans(),
        api.checkSubscription()
      ]);

      if (plansRes.status === 'fulfilled' && plansRes.value.data) {
        const plans = plansRes.value.data;
        this.setData({
          plans: plans.map((p, index) => ({
            id: p.planType,
            name: p.planName,
            priceYuan: (p.price / 100).toFixed(2),
            originalPriceYuan: p.originalPrice ? (p.originalPrice / 100).toFixed(2) : '',
            duration: p.durationDays,
            description: p.description || '',
            selected: index === 0, // 默认选中第一个
            dailyPrice: (p.price / 100 / p.durationDays).toFixed(2)
          })),
          privileges: [
            { icon: '✨', title: '无限粉碎', desc: '不限次数粉碎烦恼' },
            { icon: '🌿', title: '高级语录', desc: '解锁更多治愈语录' },
            { icon: '📊', title: '数据统计', desc: '查看详细使用数据' },
            { icon: '🎨', title: '专属皮肤', desc: '会员专属主题皮肤' }
          ]
        });
      }

      if (subRes.status === 'fulfilled' && subRes.value.data) {
        const sub = subRes.value.data;
        this.setData({
          subscription: {
            status: sub.status || 'none',
            planName: sub.planName || '',
            daysLeft: sub.daysLeft || 0
          }
        });
      }
    } catch (err) {
      console.error('加载数据失败:', err);
    } finally {
      this.setData({ loading: false });
    }
  },

  // 仅刷新订阅状态
  async loadSubscriptionStatus() {
    try {
      const res = await api.checkSubscription();
      if (res.data) {
        this.setData({
          subscription: {
            status: res.data.status || 'none',
            planName: res.data.planName || '',
            daysLeft: res.data.daysLeft || 0
          }
        });
      }
    } catch (err) {
      // 静默处理
    }
  },

  // 选择套餐
  onSelectPlan(e) {
    const { id } = e.currentTarget.dataset;
    this.setData({
      selectedPlan: id,
      plans: this.data.plans.map(p => ({
        ...p,
        selected: p.id === id
      }))
    });
  },

  // 立即订阅/支付
  async onSubscribe() {
    if (this.data.paying) return;

    this.setData({ paying: true });

    try {
      // 1. 创建订单
      const orderRes = await api.createSubscriptionOrder(this.data.selectedPlan);
      const payParams = orderRes.data;

      // 2. 调起微信支付
      await api.requestPayment(payParams);

      // 3. 支付成功，刷新订阅状态
      wx.showToast({ title: '订阅成功！', icon: 'success', duration: 2000 });
      await this.loadSubscriptionStatus();

      // 更新全局状态
      const app = getApp();
      app.globalData.subscriptionStatus = this.data.subscription;

    } catch (err) {
      console.error('支付失败:', err);
      // 错误提示已在 apiService 中处理
    } finally {
      this.setData({ paying: false });
    }
  },

  // 恢复购买
  onRestore() {
    this.loadSubscriptionStatus().then(() => {
      if (this.data.subscription.status === 'active') {
        wx.showToast({ title: '购买已恢复', icon: 'success' });
      } else {
        wx.showToast({ title: '未找到有效订阅', icon: 'none' });
      }
    });
  }
});
