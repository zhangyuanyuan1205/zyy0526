/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 鉴权中间件：校验 Authorization: Bearer <token>，并限制后台接口仅管理员可访问
 */
const { zhang_pool } = require('../config/zhang_db.config');

// 校验登录令牌，把当前用户挂载到 req.zhang_user
async function zhang_auth(zhang_req, zhang_res, zhang_next) {
  try {
    const zhang_header = String(zhang_req.headers.authorization || '').trim();
    const zhang_match = /^Bearer\s+(.+)$/i.exec(zhang_header);
    if (!zhang_match) {
      return zhang_res.status(401).json({ code: 401, msg: '未登录，请先登录后再访问', data: null });
    }

    const zhang_token = zhang_match[1].trim();
    const [zhang_rows] = await zhang_pool.query(
      `SELECT u.zhang_id, u.zhang_username, u.zhang_nickname, u.zhang_phone,
              u.zhang_role, u.zhang_status, u.zhang_last_login
       FROM zhang_session s
       INNER JOIN zhang_user u ON u.zhang_id = s.zhang_user_id
       WHERE s.zhang_token = ? AND s.zhang_expire_time > NOW()
       LIMIT 1`,
      [zhang_token]
    );

    if (!zhang_rows.length) {
      return zhang_res.status(401).json({ code: 401, msg: '登录状态已过期，请重新登录', data: null });
    }

    if (Number(zhang_rows[0].zhang_status) !== 1) {
      return zhang_res.status(403).json({ code: 403, msg: '该账号已被禁用', data: null });
    }

    zhang_req.zhang_user = zhang_rows[0];
    zhang_req.zhang_token = zhang_token;
    zhang_next();
  } catch (zhang_err) {
    console.error('[鉴权] 校验失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 5000, msg: '鉴权服务异常：' + zhang_err.message, data: null });
  }
}

// 仅管理员可访问
function zhang_admin_only(zhang_req, zhang_res, zhang_next) {
  if (!zhang_req.zhang_user || zhang_req.zhang_user.zhang_role !== 'admin') {
    return zhang_res.status(403).json({ code: 403, msg: '权限不足，仅管理员可访问该接口', data: null });
  }
  zhang_next();
}

module.exports = { zhang_auth, zhang_admin_only };
