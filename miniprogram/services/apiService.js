// services/apiService.js
// 前端云函数调用封装层

/**
 * 通用云函数调用封装
 * @param {string} name - 云函数名称
 * @param {Object} data - 调用参数
 * @returns {Promise<Object>}
 */
function callCloud(name, data) {
  return new Promise((resolve, reject) => {
    wx.cloud.callFunction({
      name,
      data,
      success(res) {
        if (res.result && res.result.code === 0) {
          resolve(res.result);
        } else {
          const msg = (res.result && res.result.message) || '请求失败';
          wx.showToast({ title: msg, icon: 'none', duration: 2000 });
          reject(new Error(msg));
        }
      },
      fail(err) {
        console.error(`[apiService] 调用云函数 ${name} 失败:`, err);
        wx.showToast({ title: '网络异常，请重试', icon: 'none' });
        reject(err);
      }
    });
  });
}

// ===== 记录相关接口 =====

/**
 * 添加一条粉碎记录
 * @param {Object} record - { stressText, emotion, wisdom }
 * @returns {Promise<Object>} { code, data: { _id } }
 */
function addRecord(record) {
  return callCloud('records', {
    action: 'add',
    data: {
      stressText: record.stressText,
      emotion: record.emotion,
      wisdom: record.wisdom || ''
    }
  });
}

/**
 * 分页获取记录列表
 * @param {number} page - 页码（从1开始）
 * @param {number} pageSize - 每页数量
 * @returns {Promise<Object>} { code, data: { list, total, page, pageSize, hasMore } }
 */
function getRecords(page = 1, pageSize = 20) {
  return callCloud('records', {
    action: 'list',
    data: { page, pageSize }
  });
}

/**
 * 删除指定记录
 * @param {string} recordId - 记录 ID
 * @returns {Promise<Object>}
 */
function deleteRecord(recordId) {
  return callCloud('records', {
    action: 'delete',
    data: { recordId }
  });
}

/**
 * 获取用户统计数据
 * @returns {Promise<Object>} { code, data: { totalShredded, daysUsed, totalRelief, todayCount } }
 */
function getStats() {
  return callCloud('records', {
    action: 'stats'
  });
}

// ===== 订阅相关接口 =====

/**
 * 检查当前订阅状态
 * @returns {Promise<Object>} { code, data: { status, planType, planName, expireAt, daysLeft } }
 */
function checkSubscription() {
  return callCloud('subscription', {
    action: 'check'
  });
}

/**
 * 获取套餐列表和会员特权
 * @returns {Promise<Object>} { code, data: { plans, privileges } }
 */
function getPlans() {
  return callCloud('subscription', {
    action: 'getPlans'
  });
}

/**
 * 创建订阅订单（调起微信支付）
 * @param {string} planType - 套餐类型：monthly | quarterly | yearly
 * @returns {Promise<Object>} 支付参数（用于 wx.requestPayment）
 */
function createSubscriptionOrder(planType) {
  return callCloud('subscription', {
    action: 'createOrder',
    data: { planType }
  });
}

/**
 * 取消订阅（取消自动续费）
 * @returns {Promise<Object>}
 */
function cancelSubscription() {
  return callCloud('subscription', {
    action: 'cancel'
  });
}

/**
 * 调起微信支付（封装 wx.requestPayment）
 * @param {Object} payParams - createSubscriptionOrder 返回的支付参数
 * @returns {Promise<Object>}
 */
function requestPayment(payParams) {
  return new Promise((resolve, reject) => {
    wx.requestPayment({
      timeStamp: payParams.timeStamp,
      nonceStr: payParams.nonceStr,
      package: payParams.package,
      signType: payParams.signType,
      paySign: payParams.paySign,
      success(res) {
        wx.showToast({ title: '支付成功', icon: 'success' });
        resolve(res);
      },
      fail(err) {
        if (err.errMsg && err.errMsg.includes('cancel')) {
          wx.showToast({ title: '已取消支付', icon: 'none' });
        } else {
          wx.showToast({ title: '支付失败', icon: 'none' });
        }
        reject(err);
      }
    });
  });
}

module.exports = {
  addRecord,
  getRecords,
  deleteRecord,
  getStats,
  checkSubscription,
  getPlans,
  createSubscriptionOrder,
  cancelSubscription,
  requestPayment
};
