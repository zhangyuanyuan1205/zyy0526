/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 用户控制器：注册 / 登录 / 当前用户 / 登出
 */
const zhang_crypto = require('crypto');
const zhang_bcrypt = require('bcryptjs');
const zhang_userModel = require('../models/zhang_user.model');
const { zhang_pool } = require('../config/zhang_db.config');
const { zhang_formatTime } = require('../utils/zhang_date.util');

const zhang_USERNAME_RE = /^[A-Za-z][A-Za-z0-9_]{3,19}$/;
const zhang_PHONE_RE = /^1[3-9]\d{9}$/;

// 用户信息脱敏输出
function zhang_toUserInfo(zhang_row) {
  return {
    id: zhang_row.zhang_id,
    username: zhang_row.zhang_username,
    nickname: zhang_row.zhang_nickname,
    phone: zhang_row.zhang_phone,
    role: zhang_row.zhang_role,
    status: Number(zhang_row.zhang_status),
    createTime: zhang_formatTime(zhang_row.zhang_create_time),
    lastLogin: zhang_formatTime(zhang_row.zhang_last_login)
  };
}

// POST /api/user/register
async function zhang_register(zhang_req, zhang_res) {
  try {
    const zhang_username = String(zhang_req.body.username || '').trim();
    const zhang_password = String(zhang_req.body.password || '');
    const zhang_nickname = String(zhang_req.body.nickname || '').trim() || zhang_username;
    const zhang_phone = String(zhang_req.body.phone || '').trim();

    if (!zhang_USERNAME_RE.test(zhang_username)) {
      return zhang_res.json({ code: 4001, msg: '用户名需以字母开头，4-20 位字母、数字或下划线', data: null });
    }
    if (zhang_password.length < 6 || zhang_password.length > 20 || /\s/.test(zhang_password)) {
      return zhang_res.json({ code: 4001, msg: '密码长度需为 6-20 位且不能包含空格', data: null });
    }
    if (!zhang_PHONE_RE.test(zhang_phone)) {
      return zhang_res.json({ code: 4001, msg: '手机号格式不正确', data: null });
    }

    const zhang_exist = await zhang_userModel.zhang_findByUsername(zhang_username);
    if (zhang_exist) {
      return zhang_res.json({ code: 4009, msg: '该用户名已被注册', data: null });
    }

    const zhang_hash = await zhang_bcrypt.hash(zhang_password, 10);
    const zhang_id = await zhang_userModel.zhang_createUser({
      username: zhang_username,
      password: zhang_hash,
      nickname: zhang_nickname.slice(0, 32),
      phone: zhang_phone,
      role: 'user'
    });

    console.log('[用户注册] 成功：' + zhang_username + '（id=' + zhang_id + '）');
    zhang_res.json({ code: 0, msg: '注册成功，请登录', data: { id: zhang_id, username: zhang_username } });
  } catch (zhang_err) {
    console.error('[用户注册] 失败：', zhang_err.message);
    zhang_res.json({ code: 5004, msg: '注册失败：' + zhang_err.message, data: null });
  }
}

// POST /api/user/login
async function zhang_login(zhang_req, zhang_res) {
  try {
    const zhang_username = String(zhang_req.body.username || '').trim();
    const zhang_password = String(zhang_req.body.password || '');

    if (!zhang_username || !zhang_password) {
      return zhang_res.json({ code: 4001, msg: '用户名和密码不能为空', data: null });
    }

    const zhang_user = await zhang_userModel.zhang_findByUsername(zhang_username);
    if (!zhang_user) {
      return zhang_res.json({ code: 4002, msg: '用户名或密码错误', data: null });
    }
    if (Number(zhang_user.zhang_status) !== 1) {
      return zhang_res.json({ code: 4003, msg: '该账号已被禁用，请联系管理员', data: null });
    }

    const zhang_ok = await zhang_bcrypt.compare(zhang_password, zhang_user.zhang_password);
    if (!zhang_ok) {
      return zhang_res.json({ code: 4002, msg: '用户名或密码错误', data: null });
    }

    const zhang_token = zhang_crypto.randomBytes(24).toString('hex');
    await zhang_pool.query(
      'INSERT INTO zhang_session (zhang_token, zhang_user_id, zhang_expire_time) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))',
      [zhang_token, zhang_user.zhang_id]
    );
    await zhang_userModel.zhang_updateLastLogin(zhang_user.zhang_id);

    console.log('[用户登录] 成功：' + zhang_username);
    zhang_res.json({
      code: 0,
      msg: '登录成功',
      data: {
        token: zhang_token,
        tokenType: 'Bearer',
        expireDays: 7,
        user: {
          id: zhang_user.zhang_id,
          username: zhang_user.zhang_username,
          nickname: zhang_user.zhang_nickname,
          phone: zhang_user.zhang_phone,
          role: zhang_user.zhang_role
        }
      }
    });
  } catch (zhang_err) {
    console.error('[用户登录] 失败：', zhang_err.message);
    zhang_res.json({ code: 5004, msg: '登录失败：' + zhang_err.message, data: null });
  }
}

// GET /api/user/info
async function zhang_getInfo(zhang_req, zhang_res) {
  try {
    const zhang_user = await zhang_userModel.zhang_findById(zhang_req.zhang_user.zhang_id);
    if (!zhang_user) {
      return zhang_res.json({ code: 4004, msg: '用户不存在', data: null });
    }
    zhang_res.json({ code: 0, msg: '获取当前用户成功', data: zhang_toUserInfo(zhang_user) });
  } catch (zhang_err) {
    console.error('[用户信息] 查询失败：', zhang_err.message);
    zhang_res.json({ code: 5004, msg: '获取用户信息失败：' + zhang_err.message, data: null });
  }
}

// POST /api/user/logout
async function zhang_logout(zhang_req, zhang_res) {
  try {
    await zhang_pool.query('DELETE FROM zhang_session WHERE zhang_token = ?', [zhang_req.zhang_token]);
    console.log('[用户登出] token 已注销');
    zhang_res.json({ code: 0, msg: '已退出登录', data: null });
  } catch (zhang_err) {
    console.error('[用户登出] 失败：', zhang_err.message);
    zhang_res.json({ code: 5004, msg: '退出登录失败：' + zhang_err.message, data: null });
  }
}

module.exports = { zhang_register, zhang_login, zhang_getInfo, zhang_logout };
