// 完成版新增：测 src/utils/date.js 的 formatDate。
// 对应第 1 课用 Copilot 补全写出的那个函数，也是第 6 课用 /tests 生成测试骨架的那条线。
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { formatDate, today, compareDates, isDateBefore } = require("../src/utils/date");

test("formatDate 输出 YYYY-MM-DD", () => {
  assert.equal(formatDate(new Date(2026, 10, 3)), "2026-11-03");
});

test("formatDate 给一位数的月和日补零", () => {
  assert.equal(formatDate(new Date(2026, 0, 5)), "2026-01-05");
});

test("formatDate 也接受日期字符串输入", () => {
  assert.equal(formatDate("2026-11-03T12:00:00"), "2026-11-03");
});

test("today 返回今天的 YYYY-MM-DD", () => {
  assert.equal(today(), formatDate(new Date()));
});

test("compareDates：早于为负、晚于为正、同一天为 0", () => {
  assert.ok(compareDates("2026-11-01", "2026-11-02") < 0);
  assert.ok(compareDates("2026-11-02", "2026-11-01") > 0);
  assert.equal(compareDates("2026-11-01", "2026-11-01"), 0);
});

test("compareDates：空日期算更大，升序排在最后", () => {
  assert.ok(compareDates("", "2026-11-01") > 0);
  assert.ok(compareDates("2026-11-01", "") < 0);
  assert.equal(compareDates("", ""), 0);
});

test("isDateBefore：严格早于才为 true", () => {
  assert.equal(isDateBefore("2026-11-01", "2026-11-02"), true);
  assert.equal(isDateBefore("2026-11-02", "2026-11-02"), false);
  assert.equal(isDateBefore("2026-11-03", "2026-11-02"), false);
  assert.equal(isDateBefore("", "2026-11-02"), false);
});
