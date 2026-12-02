/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
 * 服务入口：端口固定 9526
 */
const zhang_app = require('./app');

const zhang_PORT = 9526;

zhang_app.listen(zhang_PORT, () => {
  console.log(`安立方后端服务已启动：http://localhost:${zhang_PORT}`);
});
