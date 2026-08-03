// cloudfunctions/subscription/index.js
// 订阅管理云函数 - 微信支付订阅管理

const cloud = require('wx-server-sdk');
const crypto = require('crypto');
const config = require('./config');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const COLLECTION_NAME = 'subscriptions';
const ORDER_COLLECTION = 'orders';

/**
 * 云函数入口
 * @param {Object} event
 * @param {string} event.action - check | getPlans | createOrder | handlePayNotify | cancel
 * @param {Object} event.data
 */
exports.main = async (event, context) => {
  const { OPENID, APPID } = cloud.getWXContext();
  const { action, data = {} } = event;

  try {
    switch (action) {
      case 'check':
        return await checkSubscription(OPENID);
      case 'getPlans':
        return getPlans();
      case 'createOrder':
        return await createOrder(OPENID, APPID, data);
      case 'handlePayNotify':
        return await handlePayNotify(data);
      case 'cancel':
        return await cancelSubscription(OPENID);
      default:
        return { code: -1, message: '未知的操作类型' };
    }
  } catch (err) {
    console.error('[subscription] 操作失败:', action, err);
    return { code: -1, message: '操作失败: ' + err.message };
  }
};

/**
 * 检查用户当前订阅状态
 * @param {string} openid
 * @returns {Object} { status, planType, expireAt, ... }
 */
async function checkSubscription(openid) {
  const result = await db.collection(COLLECTION_NAME)
    .where({ _openid: openid })
    .orderBy('createdAt', 'desc')
    .limit(1)
    .get();

  if (result.data.length === 0) {
    return {
      code: 0,
      data: {
        status: 'none', // none | active | expired
        message: '尚未订阅'
      }
    };
  }

  const sub = result.data[0];
  const now = new Date();
  const expireAt = new Date(sub.expireAt);
  const isActive = expireAt > now;

  // 如果过期，更新状态
  if (!isActive && sub.status === 'active') {
    await db.collection(COLLECTION_NAME).doc(sub._id).update({
      data: { status: 'expired' }
    });
    sub.status = 'expired';
  }

  const planInfo = config.PLANS[sub.planType] || {};
  const daysLeft = isActive
    ? Math.ceil((expireAt - now) / (1000 * 60 * 60 * 24))
    : 0;

  return {
    code: 0,
    data: {
      status: isActive ? 'active' : 'expired',
      planType: sub.planType,
      planName: planInfo.name || sub.planType,
      expireAt: sub.expireAt,
      daysLeft,
      orderId: sub.orderId,
      autoRenew: sub.autoRenew || false
    }
  };
}

/**
 * 获取所有套餐信息
 */
function getPlans() {
  const planList = Object.values(config.PLANS).map(plan => ({
    id: plan.id,
    name: plan.name,
    priceYuan: plan.priceYuan,
    duration: plan.duration,
    description: plan.description
  }));

  return {
    code: 0,
    data: {
      plans: planList,
      privileges: config.PRIVILEGES
    }
  };
}

/**
 * 创建微信支付订阅订单
 * 调用微信支付统一下单接口（JSAPI）
 * @param {string} openid
 * @param {string} appid
 * @param {Object} data - { planType }
 */
async function createOrder(openid, appid, data) {
  const { planType } = data;
  const plan = config.PLANS[planType];

  if (!plan) {
    return { code: -1, message: '无效的套餐类型' };
  }

  // 生成商户订单号
  const outTradeNo = `SUB${Date.now()}${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
  const nonceStr = generateNonceStr(32);
  const timestamp = Math.floor(Date.now() / 1000).toString();

  // 构造统一下单请求参数（微信支付 v2）
  const reqObj = {
    appid,
    mch_id: config.MCH_ID,
    nonce_str: nonceStr,
    body: `解压空间-${plan.name}订阅`,
    out_trade_no: outTradeNo,
    total_fee: plan.price,
    spbill_create_ip: '127.0.0.1',
    notify_url: config.NOTIFY_URL,
    trade_type: 'JSAPI',
    openid
  };

  // 签名（MD5）
  const signStr = buildSignString(reqObj) + '&key=' + config.API_KEY;
  const sign = crypto.createHash('md5').update(signStr).digest('hex').toUpperCase();
  reqObj.sign = sign;

  // 将订单信息写入数据库（待支付状态）
  await db.collection(ORDER_COLLECTION).add({
    data: {
      _openid: openid,
      outTradeNo,
      planType,
      planName: plan.name,
      totalFee: plan.price,
      status: 'pending',
      createdAt: db.serverDate()
    }
  });

  // 调用微信统一下单接口
  const xmlBody = objToXml(reqObj);
  const httpResult = await cloud.httpService.post(
    'https://api.mch.weixin.qq.com/pay/unifiedorder',
    xmlBody,
    { headers: { 'Content-Type': 'text/xml' } }
  );

  const resObj = parseXml(httpResult.body || httpResult.data);

  if (resObj.return_code !== 'SUCCESS' || resObj.result_code !== 'SUCCESS') {
    console.error('[subscription] 统一下单失败:', resObj);
    return {
      code: -1,
      message: resObj.err_code_des || '下单失败，请稍后重试'
    };
  }

  // 构造前端调起支付所需的参数
  const prepayId = resObj.prepay_id;
  const paySignObj = {
    appId: appid,
    timeStamp: timestamp,
    nonceStr: nonceStr,
    package: `prepay_id=${prepayId}`,
    signType: 'MD5'
  };
  const paySignStr = buildSignString(paySignObj) + '&key=' + config.API_KEY;
  const paySign = crypto.createHash('md5').update(paySignStr).digest('hex').toUpperCase();

  return {
    code: 0,
    message: '下单成功',
    data: {
      timeStamp: timestamp,
      nonceStr,
      package: `prepay_id=${prepayId}`,
      signType: 'MD5',
      paySign,
      outTradeNo,
      planType,
      planName: plan.name,
      priceYuan: plan.priceYuan
    }
  };
}

/**
 * 处理微信支付回调通知
 * 由微信支付系统调用（HTTP触发）
 * @param {Object} data - XML 解析后的回调数据
 */
async function handlePayNotify(data) {
  const { out_trade_no, result_code, transaction_id } = data;

  if (result_code !== 'SUCCESS') {
    console.warn('[subscription] 支付失败回调:', data);
    return xmlSuccessResponse();
  }

  // 查询订单记录
  const orderResult = await db.collection(ORDER_COLLECTION)
    .where({ outTradeNo: out_trade_no })
    .limit(1)
    .get();

  if (orderResult.data.length === 0) {
    console.error('[subscription] 未找到订单:', out_trade_no);
    return xmlSuccessResponse();
  }

  const order = orderResult.data[0];
  const plan = config.PLANS[order.planType];

  // 计算过期时间
  const now = new Date();
  const expireAt = new Date(now.getTime() + plan.duration * 24 * 60 * 60 * 1000);

  // 写入订阅记录（激活状态）
  await db.collection(COLLECTION_NAME).add({
    data: {
      _openid: order._openid,
      planType: order.planType,
      status: 'active',
      orderId: out_trade_no,
      transactionId: transaction_id,
      totalFee: order.totalFee,
      startAt: db.serverDate(),
      expireAt,
      autoRenew: false,
      createdAt: db.serverDate()
    }
  });

  // 更新订单状态为已支付
  await db.collection(ORDER_COLLECTION).doc(order._id).update({
    data: {
      status: 'paid',
      transactionId,
      paidAt: db.serverDate()
    }
  });

  return xmlSuccessResponse();
}

/**
 * 取消订阅（标记为不自动续费）
 * @param {string} openid
 */
async function cancelSubscription(openid) {
  const result = await db.collection(COLLECTION_NAME)
    .where({
      _openid: openid,
      status: 'active'
    })
    .update({
      data: { autoRenew: false }
    });

  return {
    code: 0,
    message: '已取消自动续费，当前订阅到期前仍可使用',
    data: { updated: result.stats.updated }
  };
}

// ===== 工具函数 =====

/** 生成随机字符串 */
function generateNonceStr(len = 32) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < len; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/** 构造签名参数字符串（按 ASCII 码升序排列） */
function buildSignString(obj) {
  const keys = Object.keys(obj)
    .filter(k => obj[k] !== '' && obj[k] !== null && obj[k] !== undefined)
    .sort();
  return keys.map(k => `${k}=${obj[k]}`).join('&');
}

/** 对象转 XML */
function objToXml(obj) {
  let xml = '<xml>';
  Object.entries(obj).forEach(([k, v]) => {
    xml += `<${k}><![CDATA[${v}]]></${k}>`;
  });
  xml += '</xml>';
  return xml;
}

/** 简单 XML 解析（用于回调结果解析） */
function parseXml(xml) {
  const result = {};
  const regex = /<(\w+)><!\[CDATA\[([\s\S]*?)\]\]><\/\1>/g;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    result[match[1]] = match[2];
  }
  // 也处理不带 CDATA 的情况
  const regex2 = /<(\w+)>([\s\S]*?)<\/\1>/g;
  while ((match = regex2.exec(xml)) !== null) {
    if (!result[match[1]]) {
      result[match[1]] = match[2];
    }
  }
  return result;
}

/** 支付回调成功响应 XML */
function xmlSuccessResponse() {
  return '<xml><return_code><![CDATA[SUCCESS]]></return_code><return_msg><![CDATA[OK]]></return_msg></xml>';
}
