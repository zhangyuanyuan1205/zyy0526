/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
 * 数据库相关路由
 */
const zhang_express = require('express');
const zhang_dbController = require('../controllers/zhang_db.controller');

const zhang_router = zhang_express.Router();

zhang_router.post('/db/test', zhang_dbController.zhang_testConnection);

module.exports = zhang_router;
