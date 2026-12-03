/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 图文列表路由
 */
const zhang_express = require('express');
const zhang_galleryController = require('../controllers/zhang_gallery.controller');

const zhang_router = zhang_express.Router();

zhang_router.get('/gallery', zhang_galleryController.zhang_getGalleryList);
zhang_router.get('/gallery/list', zhang_galleryController.zhang_getGalleryList);
zhang_router.get('/gallery/categories', zhang_galleryController.zhang_getCategories);

module.exports = zhang_router;
