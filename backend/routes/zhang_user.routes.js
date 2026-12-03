/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 用户路由：注册 / 登录 / 信息 / 登出
 */
const zhang_express = require('express');
const zhang_userController = require('../controllers/zhang_user.controller');
const { zhang_auth } = require('../middlewares/zhang_auth.middleware');

const zhang_router = zhang_express.Router();

zhang_router.post('/user/register', zhang_userController.zhang_register);
zhang_router.post('/user/login', zhang_userController.zhang_login);
zhang_router.get('/user/info', zhang_auth, zhang_userController.zhang_getInfo);
zhang_router.post('/user/logout', zhang_auth, zhang_userController.zhang_logout);

module.exports = zhang_router;
