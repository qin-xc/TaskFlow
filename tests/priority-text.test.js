// 第 11 课新增：优先级文字说明 priorityText 的用例。
// 由内部取值派生：high → 高、medium → 中、low → 低；空优先级要兜得住。
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { listTasks } = require("../src/api/tasks");

function callList(query = {}) {
  let payload;
  listTasks({ query }, { json(data) { payload = data; } });
  return payload;
}

test("每条任务都带 priorityText，且与 priority 一一对应", () => {
  const { items } = callList({ pageSize: 25 });
  const expected = { high: "高", medium: "中", low: "低" };
  for (const t of items) {
    assert.equal(t.priorityText, expected[t.priority], `任务 ${t.id} 的 priorityText 不对`);
  }
});

test("标了 low 的任务，priorityText 为「低」", () => {
  const { items } = callList({ pageSize: 25 });
  assert.equal(items.find((t) => t.id === 5).priorityText, "低");
});

test("没标优先级的任务，priorityText 按默认档兜底为「中」，不报错", () => {
  const { items } = callList({ pageSize: 25 });
  const t1 = items.find((t) => t.id === 1);
  assert.equal(t1.priority, "medium");
  assert.equal(t1.priorityText, "中");
});
