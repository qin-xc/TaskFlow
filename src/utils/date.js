// src/utils/date.js — 日期工具函数
//
// 第 1 课 Copilot 演示的结果：先写清意图注释和函数签名，
// Copilot 用幽灵补全猜出函数体，按 Tab 接受，就是下面这段。

// 把日期格式化成四位年、两位月、两位日，中间用短横线连接的字符串，
// 例如 2026-11-03。
function formatDate(date) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

module.exports = { formatDate };
