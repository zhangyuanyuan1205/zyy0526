/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 用户数据模型：对接 zhang_user 表
 */
const { zhang_pool } = require('../config/zhang_db.config');

// 按用户名查询（含密码，仅登录使用）
async function zhang_findByUsername(zhang_username) {
  const [zhang_rows] = await zhang_pool.query('SELECT * FROM zhang_user WHERE zhang_username = ? LIMIT 1', [zhang_username]);
  return zhang_rows[0] || null;
}

// 按 ID 查询（不含密码）
async function zhang_findById(zhang_id) {
  const [zhang_rows] = await zhang_pool.query(
    `SELECT zhang_id, zhang_username, zhang_nickname, zhang_phone, zhang_role,
            zhang_status, zhang_create_time, zhang_last_login
     FROM zhang_user WHERE zhang_id = ? LIMIT 1`,
    [zhang_id]
  );
  return zhang_rows[0] || null;
}

// 创建用户
async function zhang_createUser({ username, password, nickname, phone, role }) {
  const [zhang_result] = await zhang_pool.query(
    `INSERT INTO zhang_user (zhang_username, zhang_password, zhang_nickname, zhang_phone, zhang_role, zhang_status)
     VALUES (?, ?, ?, ?, ?, 1)`,
    [username, password, nickname, phone, role || 'user']
  );
  return zhang_result.insertId;
}

// 更新最后登录时间
async function zhang_updateLastLogin(zhang_id) {
  await zhang_pool.query('UPDATE zhang_user SET zhang_last_login = NOW() WHERE zhang_id = ?', [zhang_id]);
}

// 统计用户数
async function zhang_countUsers(zhang_kw) {
  const zhang_params = [];
  let zhang_sql = 'SELECT COUNT(*) AS zhang_total FROM zhang_user';
  if (zhang_kw) {
    zhang_sql += ' WHERE zhang_username LIKE ? OR zhang_nickname LIKE ? OR zhang_phone LIKE ?';
    const zhang_like = '%' + zhang_kw + '%';
    zhang_params.push(zhang_like, zhang_like, zhang_like);
  }
  const [zhang_rows] = await zhang_pool.query(zhang_sql, zhang_params);
  return Number(zhang_rows[0].zhang_total);
}

// 后台用户分页列表（不含密码）
async function zhang_listUsers({ kw, offset, size }) {
  const zhang_params = [];
  let zhang_sql = `
    SELECT zhang_id, zhang_username, zhang_nickname, zhang_phone, zhang_role,
           zhang_status, zhang_create_time, zhang_last_login
    FROM zhang_user`;
  if (kw) {
    zhang_sql += ' WHERE zhang_username LIKE ? OR zhang_nickname LIKE ? OR zhang_phone LIKE ?';
    const zhang_like = '%' + kw + '%';
    zhang_params.push(zhang_like, zhang_like, zhang_like);
  }
  zhang_sql += ' ORDER BY zhang_id ASC LIMIT ? OFFSET ?';
  zhang_params.push(size, offset);
  const [zhang_rows] = await zhang_pool.query(zhang_sql, zhang_params);
  return zhang_rows;
}

// 后台更新用户（动态字段）
async function zhang_updateUser(zhang_id, zhang_fields) {
  const zhang_sets = [];
  const zhang_params = [];
  ['nickname', 'phone', 'role', 'status', 'password'].forEach((zhang_key) => {
    if (zhang_fields[zhang_key] !== undefined && zhang_fields[zhang_key] !== null && zhang_fields[zhang_key] !== '') {
      zhang_sets.push(zhang_key === 'password' ? 'zhang_password = ?' : 'zhang_' + zhang_key + ' = ?');
      zhang_params.push(zhang_fields[zhang_key]);
    }
  });
  if (!zhang_sets.length) return 0;
  zhang_params.push(zhang_id);
  const [zhang_result] = await zhang_pool.query('UPDATE zhang_user SET ' + zhang_sets.join(', ') + ' WHERE zhang_id = ?', zhang_params);
  return zhang_result.affectedRows;
}

// 后台删除用户
async function zhang_deleteUser(zhang_id) {
  const [zhang_result] = await zhang_pool.query('DELETE FROM zhang_user WHERE zhang_id = ?', [zhang_id]);
  return zhang_result.affectedRows;
}

// 全部用户（统计指数使用）
async function zhang_getAllUsers() {
  const [zhang_rows] = await zhang_pool.query('SELECT zhang_id, zhang_username, zhang_nickname, zhang_last_login FROM zhang_user ORDER BY zhang_id');
  return zhang_rows;
}

module.exports = {
  zhang_findByUsername,
  zhang_findById,
  zhang_createUser,
  zhang_updateLastLogin,
  zhang_countUsers,
  zhang_listUsers,
  zhang_updateUser,
  zhang_deleteUser,
  zhang_getAllUsers
};
