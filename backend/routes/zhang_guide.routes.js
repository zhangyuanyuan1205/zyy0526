/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 科普文章路由
 */
const zhang_express = require('express');
const zhang_guideController = require('../controllers/zhang_guide.controller');

const zhang_router = zhang_express.Router();

zhang_router.get('/guide/list', zhang_guideController.zhang_getGuideList);
zhang_router.get('/guide/search', zhang_guideController.zhang_searchGuide);
zhang_router.get('/guide/categories', zhang_guideController.zhang_getCategories);
zhang_router.get('/guide/detail', zhang_guideController.zhang_getGuideDetail);

module.exports = zhang_router;
