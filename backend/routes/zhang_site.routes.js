/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
 * 站点相关路由
 */
const zhang_express = require('express');
const zhang_siteController = require('../controllers/zhang_site.controller');

const zhang_router = zhang_express.Router();

zhang_router.get('/site/info', zhang_siteController.zhang_getSiteInfo);
zhang_router.get('/health', zhang_siteController.zhang_checkHealth);

module.exports = zhang_router;
