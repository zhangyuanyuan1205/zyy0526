/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 科技新闻数据模型：对接 zhang_news 表，支持分页 / 搜索 / 详情
 */
const { zhang_pool } = require('../config/zhang_db.config');

// 查询新闻列表（按发布时间倒序）
async function zhang_getNewsList() {
  const zhang_sql = `
    SELECT zhang_id, zhang_title, zhang_summary, zhang_category,
           zhang_source, zhang_view_count, zhang_publish_time
    FROM zhang_news
    ORDER BY zhang_publish_time DESC, zhang_id DESC
  `;
  const [zhang_rows] = await zhang_pool.query(zhang_sql);
  return zhang_rows;
}

// 关键词条件
function zhang_buildKw(zhang_kw) {
  if (!zhang_kw) {
    return { zhang_sql: '', zhang_params: [] };
  }
  const zhang_like = '%' + zhang_kw + '%';
  return {
    zhang_sql: ' WHERE (zhang_title LIKE ? OR zhang_summary LIKE ? OR zhang_content LIKE ?)',
    zhang_params: [zhang_like, zhang_like, zhang_like]
  };
}

// 统计新闻条数（可带关键词）
async function zhang_countNews(zhang_kw) {
  const zhang_w = zhang_buildKw(zhang_kw);
  const [zhang_rows] = await zhang_pool.query('SELECT COUNT(*) AS zhang_total FROM zhang_news' + zhang_w.zhang_sql, zhang_w.zhang_params);
  return Number(zhang_rows[0].zhang_total);
}

// 分页列表
async function zhang_getNewsPage({ kw, offset, size }) {
  const zhang_w = zhang_buildKw(kw);
  const [zhang_rows] = await zhang_pool.query(
    `SELECT zhang_id, zhang_title, zhang_summary, zhang_category, zhang_source,
            zhang_view_count, zhang_publish_time
     FROM zhang_news${zhang_w.zhang_sql}
     ORDER BY zhang_publish_time DESC, zhang_id DESC
     LIMIT ? OFFSET ?`,
    [...zhang_w.zhang_params, size, offset]
  );
  return zhang_rows;
}

// 新闻详情
async function zhang_getNewsById(zhang_id) {
  const [zhang_rows] = await zhang_pool.query('SELECT * FROM zhang_news WHERE zhang_id = ? LIMIT 1', [zhang_id]);
  return zhang_rows[0] || null;
}

// 浏览量 +1
async function zhang_incView(zhang_id) {
  await zhang_pool.query('UPDATE zhang_news SET zhang_view_count = zhang_view_count + 1 WHERE zhang_id = ?', [zhang_id]);
}

// 相关推荐
async function zhang_getRelated(zhang_category, zhang_excludeId, zhang_limit) {
  const [zhang_rows] = await zhang_pool.query(
    `SELECT zhang_id, zhang_title, zhang_category, zhang_source, zhang_publish_time
     FROM zhang_news
     WHERE zhang_category = ? AND zhang_id <> ?
     ORDER BY zhang_publish_time DESC LIMIT ?`,
    [zhang_category, zhang_excludeId, zhang_limit]
  );
  return zhang_rows;
}

// 后台新增
async function zhang_createNews(zhang_data) {
  const [zhang_result] = await zhang_pool.query(
    `INSERT INTO zhang_news (zhang_title, zhang_category, zhang_source, zhang_summary, zhang_content, zhang_publish_time)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [zhang_data.title, zhang_data.category, zhang_data.source, zhang_data.summary, zhang_data.content, zhang_data.publishTime]
  );
  return zhang_result.insertId;
}

// 后台更新
async function zhang_updateNews(zhang_id, zhang_data) {
  const [zhang_result] = await zhang_pool.query(
    `UPDATE zhang_news
     SET zhang_title = ?, zhang_category = ?, zhang_source = ?, zhang_summary = ?, zhang_content = ?, zhang_publish_time = ?
     WHERE zhang_id = ?`,
    [zhang_data.title, zhang_data.category, zhang_data.source, zhang_data.summary, zhang_data.content, zhang_data.publishTime, zhang_id]
  );
  return zhang_result.affectedRows;
}

// 后台删除
async function zhang_deleteNews(zhang_id) {
  const [zhang_result] = await zhang_pool.query('DELETE FROM zhang_news WHERE zhang_id = ?', [zhang_id]);
  return zhang_result.affectedRows;
}

module.exports = {
  zhang_getNewsList,
  zhang_countNews,
  zhang_getNewsPage,
  zhang_getNewsById,
  zhang_incView,
  zhang_getRelated,
  zhang_createNews,
  zhang_updateNews,
  zhang_deleteNews
};
