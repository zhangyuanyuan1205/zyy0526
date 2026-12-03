/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 科技新闻路由
 */
const zhang_express = require('express');
const zhang_newsController = require('../controllers/zhang_news.controller');

const zhang_router = zhang_express.Router();

zhang_router.get('/news', zhang_newsController.zhang_getNewsList);
zhang_router.get('/news/list', zhang_newsController.zhang_getNewsPage);
zhang_router.get('/news/search', zhang_newsController.zhang_searchNews);
zhang_router.get('/news/detail', zhang_newsController.zhang_getNewsDetail);

module.exports = zhang_router;
