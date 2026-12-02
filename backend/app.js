/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
 * Express 应用装配：跨域、JSON 解析、/api 路由、frontend 静态资源托管
 */
require('dotenv').config();

const zhang_path = require('path');
const zhang_express = require('express');
const zhang_cors = require('cors');

const zhang_siteRoutes = require('./routes/zhang_site.routes');

const zhang_app = zhang_express();

// 支持所有跨域访问
zhang_app.use(zhang_cors({ origin: '*', methods: '*', allowedHeaders: '*' }));
zhang_app.use(zhang_express.json());
zhang_app.use(zhang_express.urlencoded({ extended: true }));

// 所有接口统一以 /api 为前缀
zhang_app.use('/api', zhang_siteRoutes);

// /api 下未匹配到的路径统一返回 404
zhang_app.use('/api', (zhang_req, zhang_res) => {
  zhang_res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 托管前端静态资源
zhang_app.use(zhang_express.static(zhang_path.join(__dirname, '..', 'frontend')));

module.exports = zhang_app;
