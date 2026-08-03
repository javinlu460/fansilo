// cloudfunctions/subscription/config.js
// 微信支付及订阅相关配置
// 部署前请替换为真实配置值

module.exports = {
  // 微信支付商户号
  MCH_ID: 'YOUR_MCH_ID',

  // 微信支付 API 密钥（APIv2）
  API_KEY: 'YOUR_API_KEY',

  // 微信支付 APIv3 密钥（推荐使用 v3）
  API_V3_KEY: 'YOUR_API_V3_KEY',

  // 支付回调通知地址（云函数 HTTP 触发地址）
  NOTIFY_URL: 'https://your-cloud-function-url/payNotify',

  // 订阅套餐配置
  PLANS: {
    monthly: {
      id: 'monthly',
      name: '月卡',
      price: 990,         // 单位：分（9.9元 = 990分）
      priceYuan: '9.9',
      duration: 30,       // 有效期天数
      description: '按月订阅，随时取消'
    },
    quarterly: {
      id: 'quarterly',
      name: '季卡',
      price: 2490,        // 24.9元 = 2490分
      priceYuan: '24.9',
      duration: 90,
      description: '季度优惠，节省17%'
    },
    yearly: {
      id: 'yearly',
      name: '年卡',
      price: 7990,        // 79.9元 = 7990分
      priceYuan: '79.9',
      duration: 365,
      description: '年度最划算，节省33%'
    }
  },

  // 会员特权描述
  PRIVILEGES: [
    { icon: '✨', title: '无限粉碎次数', desc: '不限制每日粉碎烦恼的次数' },
    { icon: '🌿', title: '高级治愈语录', desc: '解锁专属深度治愈语录库' },
    { icon: '📊', title: '数据统计分析', desc: '查看情绪趋势与详细统计报告' },
    { icon: '🎨', title: '专属主题皮肤', desc: '解锁多款精美主题皮肤' }
  ]
};
