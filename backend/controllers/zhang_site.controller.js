/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
 * 站点信息与健康检查控制器
 */
const { zhang_pool } = require('../config/zhang_db.config');

const zhang_siteInfo = {
  projectName: '安立方 · 应急防灾科普交互页面',
  category: '自选',
  studentName: '张圆圆',
  studentId: '24001010526',
  port: 9526
};

// GET /api/site/info
function zhang_getSiteInfo(zhang_req, zhang_res) {
  zhang_res.json({ code: 0, msg: '获取项目信息成功', data: zhang_siteInfo });
}

// GET /api/health
async function zhang_checkHealth(zhang_req, zhang_res) {
  try {
    await zhang_pool.query('SELECT 1');
    zhang_res.json({
      code: 0,
      msg: '服务与数据库均正常',
      data: { server: 'ok', database: 'connected' }
    });
  } catch (zhang_err) {
    console.error('[健康检查] 数据库连接失败：', zhang_err.message);
    zhang_res.json({
      code: 0,
      msg: '服务正常，数据库暂未连接',
      data: { server: 'ok', database: 'disconnected' }
    });
  }
}

module.exports = { zhang_getSiteInfo, zhang_checkHealth };
