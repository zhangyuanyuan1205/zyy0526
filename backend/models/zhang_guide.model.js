/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 科普文章数据模型：对接 zhang_guide 表
 */
const { zhang_pool } = require('../config/zhang_db.config');

// 列表查询条件拼装
function zhang_buildWhere(zhang_category, zhang_kw) {
  const zhang_conditions = [];
  const zhang_params = [];
  if (zhang_category) {
    zhang_conditions.push('zhang_category = ?');
    zhang_params.push(zhang_category);
  }
  if (zhang_kw) {
    zhang_conditions.push('(zhang_title LIKE ? OR zhang_summary LIKE ? OR zhang_content LIKE ?)');
    const zhang_like = '%' + zhang_kw + '%';
    zhang_params.push(zhang_like, zhang_like, zhang_like);
  }
  return {
    zhang_sql: zhang_conditions.length ? ' WHERE ' + zhang_conditions.join(' AND ') : '',
    zhang_params
  };
}

// 统计条数
async function zhang_countGuides(zhang_category, zhang_kw) {
  const zhang_w = zhang_buildWhere(zhang_category, zhang_kw);
  const [zhang_rows] = await zhang_pool.query('SELECT COUNT(*) AS zhang_total FROM zhang_guide' + zhang_w.zhang_sql, zhang_w.zhang_params);
  return Number(zhang_rows[0].zhang_total);
}

// 分页列表（不含正文，减小传输体积）
async function zhang_getGuideList({ category, kw, offset, size }) {
  const zhang_w = zhang_buildWhere(category, kw);
  const zhang_sql = `
    SELECT zhang_id, zhang_title, zhang_category, zhang_summary, zhang_image,
           zhang_publish_time, zhang_view_count
    FROM zhang_guide${zhang_w.zhang_sql}
    ORDER BY zhang_publish_time DESC, zhang_id DESC
    LIMIT ? OFFSET ?`;
  const [zhang_rows] = await zhang_pool.query(zhang_sql, [...zhang_w.zhang_params, size, offset]);
  return zhang_rows;
}

// 分类列表
async function zhang_getCategories() {
  const [zhang_rows] = await zhang_pool.query(
    'SELECT zhang_category AS category, COUNT(*) AS zhang_count FROM zhang_guide GROUP BY zhang_category ORDER BY zhang_count DESC'
  );
  return zhang_rows;
}

// 详情
async function zhang_getGuideById(zhang_id) {
  const [zhang_rows] = await zhang_pool.query('SELECT * FROM zhang_guide WHERE zhang_id = ? LIMIT 1', [zhang_id]);
  return zhang_rows[0] || null;
}

// 浏览量 +1
async function zhang_incView(zhang_id) {
  await zhang_pool.query('UPDATE zhang_guide SET zhang_view_count = zhang_view_count + 1 WHERE zhang_id = ?', [zhang_id]);
}

// 相关推荐（同分类，排除自身）
async function zhang_getRelated(zhang_category, zhang_excludeId, zhang_limit) {
  const [zhang_rows] = await zhang_pool.query(
    `SELECT zhang_id, zhang_title, zhang_category, zhang_image, zhang_publish_time
     FROM zhang_guide
     WHERE zhang_category = ? AND zhang_id <> ?
     ORDER BY zhang_publish_time DESC LIMIT ?`,
    [zhang_category, zhang_excludeId, zhang_limit]
  );
  return zhang_rows;
}

// 后台新增
async function zhang_createGuide(zhang_data) {
  const [zhang_result] = await zhang_pool.query(
    `INSERT INTO zhang_guide (zhang_title, zhang_category, zhang_summary, zhang_content, zhang_image, zhang_publish_time)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [zhang_data.title, zhang_data.category, zhang_data.summary, zhang_data.content, zhang_data.image, zhang_data.publishTime]
  );
  return zhang_result.insertId;
}

// 后台更新
async function zhang_updateGuide(zhang_id, zhang_data) {
  const [zhang_result] = await zhang_pool.query(
    `UPDATE zhang_guide
     SET zhang_title = ?, zhang_category = ?, zhang_summary = ?, zhang_content = ?, zhang_image = ?, zhang_publish_time = ?
     WHERE zhang_id = ?`,
    [zhang_data.title, zhang_data.category, zhang_data.summary, zhang_data.content, zhang_data.image, zhang_data.publishTime, zhang_id]
  );
  return zhang_result.affectedRows;
}

// 后台删除
async function zhang_deleteGuide(zhang_id) {
  const [zhang_result] = await zhang_pool.query('DELETE FROM zhang_guide WHERE zhang_id = ?', [zhang_id]);
  return zhang_result.affectedRows;
}

module.exports = {
  zhang_countGuides,
  zhang_getGuideList,
  zhang_getCategories,
  zhang_getGuideById,
  zhang_incView,
  zhang_getRelated,
  zhang_createGuide,
  zhang_updateGuide,
  zhang_deleteGuide
};
