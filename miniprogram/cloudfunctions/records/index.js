// cloudfunctions/records/index.js
// 用户粉碎记录管理云函数

const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const _ = db.command;
const COLLECTION_NAME = 'records';

/**
 * 云函数入口
 * @param {Object} event - 调用参数
 * @param {string} event.action - 操作类型：add | list | delete | stats
 * @param {Object} event.data - 操作数据
 */
exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const { action, data = {} } = event;

  try {
    switch (action) {
      case 'add':
        return await addRecord(OPENID, data);
      case 'list':
        return await getRecords(OPENID, data);
      case 'delete':
        return await deleteRecord(OPENID, data);
      case 'stats':
        return await getStats(OPENID);
      default:
        return { code: -1, message: '未知的操作类型' };
    }
  } catch (err) {
    console.error('[records] 操作失败:', action, err);
    return { code: -1, message: '操作失败: ' + err.message };
  }
};

/**
 * 添加一条粉碎记录
 * @param {string} openid - 用户 openid
 * @param {Object} data - { stressText, emotion, wisdom }
 */
async function addRecord(openid, data) {
  const { stressText, emotion, wisdom } = data;

  if (!stressText || !emotion) {
    return { code: -1, message: '缺少必填字段' };
  }

  const result = await db.collection(COLLECTION_NAME).add({
    data: {
      _openid: openid,
      stressText,
      emotion,
      wisdom: wisdom || '',
      createdAt: db.serverDate(),
      // 用于统计的日期字段（年月日）
      dateStr: formatDate(new Date())
    }
  });

  // 同时更新用户统计表
  await updateStatsOnAdd(openid);

  return { code: 0, message: '添加成功', data: { _id: result._id } };
}

/**
 * 分页获取用户记录列表
 * @param {string} openid - 用户 openid
 * @param {Object} data - { page, pageSize }
 */
async function getRecords(openid, data) {
  const { page = 1, pageSize = 20 } = data;
  const skip = (page - 1) * pageSize;

  // 查询总数
  const countResult = await db.collection(COLLECTION_NAME)
    .where({ _openid: openid })
    .count();

  // 查询记录列表（按时间倒序）
  const listResult = await db.collection(COLLECTION_NAME)
    .where({ _openid: openid })
    .orderBy('createdAt', 'desc')
    .skip(skip)
    .limit(pageSize)
    .get();

  return {
    code: 0,
    data: {
      list: listResult.data,
      total: countResult.total,
      page,
      pageSize,
      hasMore: skip + listResult.data.length < countResult.total
    }
  };
}

/**
 * 删除指定记录
 * @param {string} openid - 用户 openid
 * @param {Object} data - { recordId }
 */
async function deleteRecord(openid, data) {
  const { recordId } = data;

  if (!recordId) {
    return { code: -1, message: '缺少记录 ID' };
  }

  // 确保只删除自己的记录
  await db.collection(COLLECTION_NAME)
    .where({
      _id: recordId,
      _openid: openid
    })
    .remove();

  return { code: 0, message: '删除成功' };
}

/**
 * 获取用户统计数据
 * @param {string} openid - 用户 openid
 */
async function getStats(openid) {
  // 查询总粉碎数
  const countResult = await db.collection(COLLECTION_NAME)
    .where({ _openid: openid })
    .count();

  // 查询使用天数（统计不同的日期数）
  const daysResult = await db.collection(COLLECTION_NAME)
    .aggregate()
    .match({ _openid: openid })
    .group({
      _id: '$dateStr'
    })
    .count('total')
    .end();

  const daysUsed = daysResult.list ? daysResult.list.length : 0;

  // 查询解压次数（今天的数据）
  const today = formatDate(new Date());
  const todayCount = await db.collection(COLLECTION_NAME)
    .where({
      _openid: openid,
      dateStr: today
    })
    .count();

  return {
    code: 0,
    data: {
      totalShredded: countResult.total,
      daysUsed,
      totalRelief: countResult.total,
      todayCount: todayCount.total
    }
  };
}

/**
 * 添加记录时更新统计信息（存储到本地缓存的备用逻辑）
 * 云数据库直接统计，此处可扩展其他统计逻辑
 */
async function updateStatsOnAdd(openid) {
  // 云函数中直接通过数据库统计，无需额外操作
  // 如需实时推送，可在此处调用微信模板消息等
}

/**
 * 格式化日期为 YYYY-MM-DD
 */
function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
