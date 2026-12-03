/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 应急准备数据模型：对接 zhang_prepared_check / zhang_drill_record / zhang_weight
 */
const { zhang_pool } = require('../config/zhang_db.config');

// 启用中的指数维度
async function zhang_getWeights() {
  const [zhang_rows] = await zhang_pool.query(
    'SELECT zhang_key, zhang_name, zhang_weight, zhang_desc FROM zhang_weight WHERE zhang_enabled = 1 ORDER BY zhang_weight DESC'
  );
  return zhang_rows;
}

// 用户全部勾选记录
async function zhang_getChecks(zhang_userId) {
  const [zhang_rows] = await zhang_pool.query(
    'SELECT zhang_item_key, zhang_checked, zhang_update_time FROM zhang_prepared_check WHERE zhang_user_id = ?',
    [zhang_userId]
  );
  return zhang_rows;
}

// 新增或更新勾选状态
async function zhang_upsertCheck(zhang_userId, zhang_itemKey, zhang_checked) {
  await zhang_pool.query(
    `INSERT INTO zhang_prepared_check (zhang_user_id, zhang_item_key, zhang_checked)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE zhang_checked = VALUES(zhang_checked)`,
    [zhang_userId, zhang_itemKey, zhang_checked ? 1 : 0]
  );
}

// 最近一次演练
async function zhang_getLatestDrill(zhang_userId) {
  const [zhang_rows] = await zhang_pool.query(
    'SELECT zhang_score, zhang_total, zhang_create_time FROM zhang_drill_record WHERE zhang_user_id = ? ORDER BY zhang_create_time DESC, zhang_id DESC LIMIT 1',
    [zhang_userId]
  );
  return zhang_rows[0] || null;
}

// 演练次数
async function zhang_countDrills(zhang_userId) {
  const [zhang_rows] = await zhang_pool.query('SELECT COUNT(*) AS zhang_total FROM zhang_drill_record WHERE zhang_user_id = ?', [zhang_userId]);
  return Number(zhang_rows[0].zhang_total);
}

// 写入演练记录
async function zhang_addDrill(zhang_userId, zhang_score, zhang_total) {
  const [zhang_result] = await zhang_pool.query(
    'INSERT INTO zhang_drill_record (zhang_user_id, zhang_score, zhang_total) VALUES (?, ?, ?)',
    [zhang_userId, zhang_score, zhang_total]
  );
  return zhang_result.insertId;
}

module.exports = {
  zhang_getWeights,
  zhang_getChecks,
  zhang_upsertCheck,
  zhang_getLatestDrill,
  zhang_countDrills,
  zhang_addDrill
};
