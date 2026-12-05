// 第 9 课补齐：筛选与分页的边界用例（搜索侧的边界在 search.test.js）。
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { listTasks } = require("../src/api/tasks");

function callList(query = {}) {
  let payload;
  listTasks({ query }, { json(data) { payload = data; } });
  return payload;
}

test("状态传不存在的值时返回空列表、total 为 0，不报错", () => {
  const payload = callList({ status: "archived" });
  assert.equal(payload.total, 0);
  assert.deepEqual(payload.items, []);
});

test("状态与负责人组合无结果时返回空列表", () => {
  const payload = callList({ status: "done", assignee: "不存在的人" });
  assert.equal(payload.total, 0);
  assert.deepEqual(payload.items, []);
});

test("页码超出范围时 items 为空，但 total 仍是筛选后的总数", () => {
  const payload = callList({ page: 99 });
  assert.equal(payload.total, 25);
  assert.deepEqual(payload.items, []);
});
