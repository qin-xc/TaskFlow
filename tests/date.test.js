// 完成版新增：测 src/utils/date.js 的 formatDate。
// 对应第 1 课用 Copilot 补全写出的那个函数，也是第 6 课用 /tests 生成测试骨架的那条线。
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { formatDate } = require("../src/utils/date");

test("formatDate 输出 YYYY-MM-DD", () => {
  assert.equal(formatDate(new Date(2026, 10, 3)), "2026-11-03");
});

test("formatDate 给一位数的月和日补零", () => {
  assert.equal(formatDate(new Date(2026, 0, 5)), "2026-01-05");
});
