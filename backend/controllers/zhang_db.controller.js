/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接测试控制器：使用页面传入的账号密码连接 MySQL 并返回结果
 */
const zhang_mysql = require('mysql2/promise');

// 将 MySQL 常见错误翻译成中文提示
function zhang_errorText(zhang_err) {
  const zhang_map = {
    ER_ACCESS_DENIED_ERROR: '用户名或密码错误，无法通过 MySQL 身份验证',
    ER_DBACCESS_DENIED_ERROR: '该账号没有访问数据库的权限',
    ECONNREFUSED: '无法连接 MySQL 服务，请确认 MySQL 已启动且端口开放',
    ETIMEDOUT: '连接超时，请检查主机地址与网络',
    ENOTFOUND: '主机地址无法解析，请检查 DB_HOST 配置',
    ER_NOT_SUPPORTED_AUTH_MODE: 'MySQL 认证方式不受支持'
  };
  return zhang_map[zhang_err.code] || zhang_err.message;
}

// POST /api/db/test
async function zhang_testConnection(zhang_req, zhang_res) {
  const zhang_body = zhang_req.body || {};
  const zhang_user = String(zhang_body.user || '').trim();
  const zhang_password = String(zhang_body.password || '');

  if (!zhang_user || !zhang_password) {
    return zhang_res.json({ code: 1001, msg: '用户名和密码不能为空', data: null });
  }

  const zhang_host = process.env.DB_HOST || 'localhost';
  const zhang_projectDb = process.env.DB_NAME || '';
  let zhang_conn = null;

  try {
    zhang_conn = await zhang_mysql.createConnection({
      host: zhang_host,
      user: zhang_user,
      password: zhang_password,
      connectTimeout: 5000,
      allowPublicKeyRetrieval: true
    });

    const [[zhang_versionRow]] = await zhang_conn.query('SELECT VERSION() AS zhang_version');
    const [zhang_dbRows] = await zhang_conn.query('SHOW DATABASES');
    const zhang_dbNames = zhang_dbRows.map((zhang_row) => Object.values(zhang_row)[0]);

    console.log('[数据库连接测试] 成功：', zhang_user + '@' + zhang_host);
    zhang_res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        host: zhang_host,
        user: zhang_user,
        version: zhang_versionRow.zhang_version,
        databaseCount: zhang_dbNames.length,
        projectDatabase: zhang_projectDb,
        projectDatabaseExists: zhang_dbNames.includes(zhang_projectDb)
      }
    });
  } catch (zhang_err) {
    console.error('[数据库连接测试] 失败：', zhang_err.code, zhang_err.message);
    zhang_res.json({
      code: zhang_err.errno || 1002,
      msg: '连接失败：' + zhang_errorText(zhang_err),
      data: { errorCode: zhang_err.code || '' }
    });
  } finally {
    if (zhang_conn) {
      await zhang_conn.end().catch(() => {});
    }
  }
}

module.exports = { zhang_testConnection };
