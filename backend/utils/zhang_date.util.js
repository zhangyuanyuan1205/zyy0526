/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 通用工具：日期格式化与分页参数归一化
 */

// 格式化为 yyyy-mm-dd HH:MM
function zhang_formatTime(zhang_date) {
  if (!zhang_date) return '';
  const zhang_d = new Date(zhang_date);
  const zhang_pad = (zhang_n) => String(zhang_n).padStart(2, '0');
  return zhang_d.getFullYear() + '-' + zhang_pad(zhang_d.getMonth() + 1) + '-' + zhang_pad(zhang_d.getDate()) +
    ' ' + zhang_pad(zhang_d.getHours()) + ':' + zhang_pad(zhang_d.getMinutes());
}

// 分页参数归一化：page 从 1 开始，size 限制 1~50
function zhang_parsePage(zhang_query) {
  let zhang_page = parseInt(zhang_query.page, 10);
  let zhang_size = parseInt(zhang_query.size, 10);
  if (!Number.isFinite(zhang_page) || zhang_page < 1) zhang_page = 1;
  if (!Number.isFinite(zhang_size) || zhang_size < 1) zhang_size = 6;
  if (zhang_size > 50) zhang_size = 50;
  return { zhang_page, zhang_size, zhang_offset: (zhang_page - 1) * zhang_size };
}

module.exports = { zhang_formatTime, zhang_parsePage };
