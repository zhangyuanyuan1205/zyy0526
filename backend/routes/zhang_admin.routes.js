/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理路由：全部经过登录校验 + 管理员权限校验
 */
const zhang_express = require('express');
const zhang_adminController = require('../controllers/zhang_admin.controller');
const { zhang_auth, zhang_admin_only } = require('../middlewares/zhang_auth.middleware');

const zhang_router = zhang_express.Router();

zhang_router.use('/admin', zhang_auth, zhang_admin_only);

// 资讯管理
zhang_router.get('/admin/news', zhang_adminController.zhang_adminNewsList);
zhang_router.post('/admin/news', zhang_adminController.zhang_adminNewsCreate);
zhang_router.put('/admin/news/:id', zhang_adminController.zhang_adminNewsUpdate);
zhang_router.delete('/admin/news/:id', zhang_adminController.zhang_adminNewsDelete);

// 科普管理
zhang_router.get('/admin/guide', zhang_adminController.zhang_adminGuideList);
zhang_router.post('/admin/guide', zhang_adminController.zhang_adminGuideCreate);
zhang_router.put('/admin/guide/:id', zhang_adminController.zhang_adminGuideUpdate);
zhang_router.delete('/admin/guide/:id', zhang_adminController.zhang_adminGuideDelete);

// 用户管理
zhang_router.get('/admin/user', zhang_adminController.zhang_adminUserList);
zhang_router.post('/admin/user', zhang_adminController.zhang_adminUserCreate);
zhang_router.put('/admin/user/:id', zhang_adminController.zhang_adminUserUpdate);
zhang_router.delete('/admin/user/:id', zhang_adminController.zhang_adminUserDelete);

// 仪表盘统计
zhang_router.get('/admin/stat/overview', zhang_adminController.zhang_statOverview);

module.exports = zhang_router;
