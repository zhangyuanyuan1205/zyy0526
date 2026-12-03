/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 安立方指数与演练路由（均需登录）
 */
const zhang_express = require('express');
const zhang_preparednessController = require('../controllers/zhang_preparedness.controller');
const { zhang_auth } = require('../middlewares/zhang_auth.middleware');

const zhang_router = zhang_express.Router();

zhang_router.get('/user/preparedness', zhang_auth, zhang_preparednessController.zhang_getPreparedness);
zhang_router.post('/user/preparedness', zhang_auth, zhang_preparednessController.zhang_savePreparedness);
zhang_router.post('/user/drill', zhang_auth, zhang_preparednessController.zhang_submitDrill);

module.exports = zhang_router;
