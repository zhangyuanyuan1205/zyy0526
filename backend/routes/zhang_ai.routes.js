/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * AI 物资参谋路由（需登录，避免接口被匿名滥用）
 */
const zhang_express = require('express');
const zhang_aiController = require('../controllers/zhang_ai.controller');
const { zhang_auth } = require('../middlewares/zhang_auth.middleware');

const zhang_router = zhang_express.Router();

zhang_router.post('/ai/checklist', zhang_auth, zhang_aiController.zhang_generateChecklist);

module.exports = zhang_router;
