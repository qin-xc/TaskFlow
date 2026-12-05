// 第 13 课新增：排序参数 sort 的用例，逐条对任务单（docs/任务单-列表排序.md）。
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { tasks, listTasks } = require("../src/api/tasks");

function callList(query = {}) {
  let payload;
  listTasks({ query }, { json(data) { payload = data; } });
  return payload;
}

test("不带 sort 时，返回顺序与种子顺序完全一致", () => {
  const { items } = callList({ pageSize: 25 });
  assert.deepEqual(items.map((t) => t.id), tasks.map((t) => t.id));
});

test("sort=dueDate 时按截止日期升序", () => {
  const { items } = callList({ pageSize: 25, sort: "dueDate" });
  const dates = items.map((t) => t.dueDate);
  assert.deepEqual(dates, [...dates].sort());
  assert.equal(items[0].dueDate, "2026-10-25");
});

test("sort=dueDate 时，没有截止日期的任务排在最后", () => {
  tasks.push({ id: 999, title: "临时无日期任务", assignee: "小林", status: "todo" });
  try {
    const { items } = callList({ pageSize: 30, sort: "dueDate" });
    assert.equal(items[items.length - 1].id, 999);
  } finally {
    tasks.pop();
  }
});

test("sort=priority 时按优先级降序，相同优先级保持原相对顺序", () => {
  const { items } = callList({ pageSize: 25, sort: "priority" });
  const rank = { high: 0, medium: 1, low: 2 };
  const ranks = items.map((t) => rank[t.priority]);
  assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b));
  // 稳定性：同一档内，id 顺序与种子里的相对顺序一致，且两次请求结果相同。
  const highIds = items.filter((t) => t.priority === "high").map((t) => t.id);
  const seedHighIds = tasks.filter((t) => t.priority === "high").map((t) => t.id);
  assert.deepEqual(highIds, seedHighIds);
  const again = callList({ pageSize: 25, sort: "priority" });
  assert.deepEqual(again.items.map((t) => t.id), items.map((t) => t.id));
});

test("排序与筛选组合：先筛选、再排序", () => {
  const { items } = callList({ status: "todo", sort: "dueDate", pageSize: 25 });
  assert.ok(items.every((t) => t.status === "todo"));
  const dates = items.map((t) => t.dueDate);
  assert.deepEqual(dates, [...dates].sort());
});

test("排序与分页组合：先排序、再分页，第二页接着第一页", () => {
  const all = callList({ sort: "dueDate", pageSize: 25 }).items.map((t) => t.id);
  const page2 = callList({ sort: "dueDate", page: 2, pageSize: 5 }).items.map((t) => t.id);
  assert.deepEqual(page2, all.slice(5, 10));
});
