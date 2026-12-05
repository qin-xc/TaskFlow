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

// 今天的日期字符串（YYYY-MM-DD）。要「今天」就调这个，不要在调用方
// 自己 new Date 再拼字符串。
function today() {
  return formatDate(new Date());
}

// 比较两个日期（YYYY-MM-DD 字符串）：a 早于 b 返回负数，晚于返回正数，
// 同一天返回 0。日期为空（缺失）的一方算「更大」，升序时排到最后。
function compareDates(a, b) {
  const da = a || "";
  const db = b || "";
  if (da === db) return 0;
  if (!da) return 1;
  if (!db) return -1;
  return da < db ? -1 : 1;
}

// a 是否严格早于 b（都是 YYYY-MM-DD 字符串）。逾期判断这类
// 「截止是否早于今天」的比较统一走这里，不要在业务代码里直接比字符串。
function isDateBefore(a, b) {
  return Boolean(a) && Boolean(b) && a < b;
}

module.exports = { formatDate, today, compareDates, isDateBefore };
