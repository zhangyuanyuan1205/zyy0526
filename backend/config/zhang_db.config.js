/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接池：凭据全部来自 backend/.env，不写死在代码中
 */
require('dotenv').config();

const zhang_mysql = require('mysql2/promise');

const zhang_pool = zhang_mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  // 本地 MySQL8 使用 caching_sha2_password，需要允许获取公钥
  allowPublicKeyRetrieval: true
});

module.exports = { zhang_pool };
