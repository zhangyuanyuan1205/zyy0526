/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * Express 应用装配：跨域、JSON 解析、/api 路由、frontend 静态资源托管、统一异常响应
 */
require('dotenv').config();

const zhang_path = require('path');
const zhang_express = require('express');
const zhang_cors = require('cors');

const zhang_siteRoutes = require('./routes/zhang_site.routes');
const zhang_dbRoutes = require('./routes/zhang_db.routes');
const zhang_newsRoutes = require('./routes/zhang_news.routes');
const zhang_galleryRoutes = require('./routes/zhang_gallery.routes');
const zhang_guideRoutes = require('./routes/zhang_guide.routes');
const zhang_userRoutes = require('./routes/zhang_user.routes');
const zhang_preparednessRoutes = require('./routes/zhang_preparedness.routes');
const zhang_aiRoutes = require('./routes/zhang_ai.routes');
const zhang_adminRoutes = require('./routes/zhang_admin.routes');

const zhang_app = zhang_express();

// 支持所有跨域访问
zhang_app.use(zhang_cors({ origin: '*', methods: '*', allowedHeaders: '*' }));
zhang_app.use(zhang_express.json());
zhang_app.use(zhang_express.urlencoded({ extended: true }));

// 所有接口统一以 /api 为前缀
zhang_app.use('/api', zhang_siteRoutes);
zhang_app.use('/api', zhang_dbRoutes);
zhang_app.use('/api', zhang_newsRoutes);
zhang_app.use('/api', zhang_galleryRoutes);
zhang_app.use('/api', zhang_guideRoutes);
zhang_app.use('/api', zhang_userRoutes);
zhang_app.use('/api', zhang_preparednessRoutes);
zhang_app.use('/api', zhang_aiRoutes);
zhang_app.use('/api', zhang_adminRoutes);

// /api 下未匹配到的路径统一返回 404
zhang_app.use('/api', (zhang_req, zhang_res) => {
  zhang_res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 托管前端静态资源
zhang_app.use(zhang_express.static(zhang_path.join(__dirname, '..', 'frontend')));

// 统一异常响应
zhang_app.use((zhang_err, zhang_req, zhang_res, zhang_next) => {
  console.error('[全局异常]', zhang_err.message);
  if (zhang_res.headersSent) {
    return zhang_next(zhang_err);
  }
  zhang_res.status(500).json({ code: 5000, msg: '服务器内部错误：' + zhang_err.message, data: null });
});

module.exports = zhang_app;
