// services/apiService.js
// 对接 Java 后端 HTTP 接口

// ===== 配置 =====
const BASE_URL = 'https://javinlu.natapp4.cc/api';

/**
 * 通用 HTTP 请求封装（自动携带 Token）
 * @param {string} method - GET / POST
 * @param {string} url - 接口路径（不含 BASE_URL）
 * @param {Object} data - 请求参数
 * @returns {Promise<Object>} 后端返回的 data 字段
 */
function request(method, url, data) {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token');
    const header = {
      'Content-Type': 'application/json'
    };
    if (token) {
      header['Authorization'] = 'Bearer ' + token;
    }

    wx.request({
      url: BASE_URL + url,
      method: method,
      data: data,
      header: header,
      success(res) {
        if (res.statusCode === 200 && res.data && res.data.code === 0) {
          resolve(res.data);
        } else if (res.statusCode === 401) {
          // Token 过期，重新登录
          console.warn('[apiService] Token 过期，重新登录');
          wx.removeStorageSync('token');
          wx.removeStorageSync('userInfo');
          // 触发重新登录
          if (typeof getApp().login === 'function') {
            getApp().login().then(() => {
              // 登录成功后重试原请求
              return request(method, url, data).then(resolve).catch(reject);
            }).catch(reject);
          } else {
            reject(new Error('登录已过期，请重新进入小程序'));
          }
        } else {
          const msg = (res.data && res.data.message) || '请求失败';
          wx.showToast({ title: msg, icon: 'none', duration: 2000 });
          reject(new Error(msg));
        }
      },
      fail(err) {
        console.error(`[apiService] ${method} ${url} 失败:`, err);
        wx.showToast({ title: '网络异常，请重试', icon: 'none' });
        reject(err);
      }
    });
  });
}

// ===== 用户相关接口 =====

/**
 * 微信登录
 * @param {string} code - wx.login 获取的临时凭证
 * @returns {Promise<Object>} { code, data: { token, userId, nickName, avatarUrl } }
 */
function login(code) {
  return request('POST', '/user/login', { code });
}

/**
 * 获取当前用户信息
 * @returns {Promise<Object>}
 */
function getUserInfo() {
  return request('GET', '/user/info');
}

/**
 * 更新用户信息
 * @param {Object} info - { nickName, avatarUrl }
 * @returns {Promise<Object>}
 */
function updateUserInfo(info) {
  return request('POST', '/user/update', info);
}

// ===== 记录相关接口 =====

/**
 * 添加一条粉碎记录
 * @param {Object} record - { stressText, emotion, wisdom }
 * @returns {Promise<Object>} { code, data: { _id } }
 */
function addRecord(record) {
  return request('POST', '/records/add', {
    stressText: record.stressText,
    emotion: record.emotion,
    wisdom: record.wisdom || ''
  });
}

/**
 * 分页获取记录列表
 * @param {number} page - 页码（从1开始）
 * @param {number} pageSize - 每页数量
 * @returns {Promise<Object>} { code, data: { list, total, page, pageSize, hasMore } }
 */
function getRecords(page = 1, pageSize = 20) {
  return request('GET', `/records/list?page=${page}&pageSize=${pageSize}`);
}

/**
 * 删除指定记录
 * @param {number} recordId - 记录 ID
 * @returns {Promise<Object>}
 */
function deleteRecord(recordId) {
  return request('POST', '/records/delete', { recordId });
}

/**
 * 获取用户统计数据
 * @returns {Promise<Object>} { code, data: { totalShredded, daysUsed, totalRelief, todayCount } }
 */
function getStats() {
  return request('GET', '/records/stats');
}

// ===== 订阅相关接口 =====

/**
 * 检查当前订阅状态
 * @returns {Promise<Object>} { code, data: { status, planType, planName, expireAt, daysLeft } }
 */
function checkSubscription() {
  return request('GET', '/subscription/check');
}

/**
 * 获取套餐列表和会员特权
 * @returns {Promise<Object>} { code, data: plans[] }
 */
function getPlans() {
  return request('GET', '/subscription/getPlans');
}

/**
 * 创建订阅订单
 * @param {string} planType - 套餐类型：monthly | quarterly | yearly
 * @returns {Promise<Object>} 支付参数
 */
function createSubscriptionOrder(planType) {
  return request('POST', '/subscription/createOrder', { planType });
}

/**
 * 取消订阅（取消自动续费）
 * @returns {Promise<Object>}
 */
function cancelSubscription() {
  return request('POST', '/subscription/cancel');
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
  // 用户
  login,
  getUserInfo,
  updateUserInfo,
  // 记录
  addRecord,
  getRecords,
  deleteRecord,
  getStats,
  // 订阅
  checkSubscription,
  getPlans,
  createSubscriptionOrder,
  cancelSubscription,
  requestPayment
};
