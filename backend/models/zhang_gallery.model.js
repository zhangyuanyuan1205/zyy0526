/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 图文列表数据模型：对接 zhang_gallery 表，支持分类过滤
 */
const { zhang_pool } = require('../config/zhang_db.config');

// 查询图文列表（按排序值升序，可选分类过滤）
async function zhang_getGalleryList(zhang_category) {
  let zhang_sql = `
    SELECT zhang_id, zhang_title, zhang_desc, zhang_image, zhang_category
    FROM zhang_gallery`;
  const zhang_params = [];
  if (zhang_category) {
    zhang_sql += ' WHERE zhang_category = ?';
    zhang_params.push(zhang_category);
  }
  zhang_sql += ' ORDER BY zhang_sort ASC, zhang_id ASC';
  const [zhang_rows] = await zhang_pool.query(zhang_sql, zhang_params);
  return zhang_rows;
}

// 分类列表
async function zhang_getCategories() {
  const [zhang_rows] = await zhang_pool.query(
    'SELECT zhang_category AS category, COUNT(*) AS zhang_count FROM zhang_gallery GROUP BY zhang_category ORDER BY zhang_count DESC'
  );
  return zhang_rows;
}

module.exports = { zhang_getGalleryList, zhang_getCategories };
