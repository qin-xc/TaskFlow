// 第 6 课新增：优先级字段 priority 的用例。
// 三档取值 high / medium / low；数据里没标的任务，返回时按默认档 medium 补上。
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { listTasks } = require("../src/api/tasks");

function callList(query = {}) {
  let payload;
  listTasks({ query }, { json(data) { payload = data; } });
  return payload;
}

test("返回的每条任务都带 priority，取值只在三档之内", () => {
  const { items } = callList({ pageSize: 25 });
  assert.equal(items.length, 25);
  for (const t of items) {
    assert.ok(["high", "medium", "low"].includes(t.priority), `任务 ${t.id} 的 priority 不合法`);
  }
});

test("数据里标了优先级的任务，返回时原样透出", () => {
  const { items } = callList({ pageSize: 25 });
  const t2 = items.find((t) => t.id === 2);
  assert.equal(t2.priority, "high");
  const t5 = items.find((t) => t.id === 5);
  assert.equal(t5.priority, "low");
});

test("数据里没标优先级的任务，返回时按默认档 medium 补上", () => {
  const { items } = callList({ pageSize: 25 });
  const t1 = items.find((t) => t.id === 1);
  assert.equal(t1.priority, "medium");
});

test("返回结构保持不变：仍是 total、page、pageSize、items 四个字段", () => {
  const payload = callList();
  assert.deepEqual(Object.keys(payload).sort(), ["items", "page", "pageSize", "total"]);
});
