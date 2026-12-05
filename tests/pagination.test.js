// 完成版新增：测任务列表接口的分页行为。
// 对应第 1 课委派单（给列表加分页）的验收项：返回结构、第二页、两页不重复、先筛选再分页。
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { listTasks } = require("../src/api/tasks");

function callList(query = {}) {
  let payload;
  listTasks({ query }, { json(data) { payload = data; } });
  return payload;
}

test("分页返回 { total, page, pageSize, items } 结构", () => {
  const r = callList();
  assert.equal(r.total, 25);
  assert.equal(r.page, 1);
  assert.equal(r.pageSize, 20);
  assert.equal(r.items.length, 20);
});

test("第二页返回剩余数据", () => {
  const r = callList({ page: "2" });
  assert.equal(r.items.length, 5);
});

test("第一页和第二页返回的数据不能重复", () => {
  const p1 = callList({ page: "1" }).items.map((t) => t.id);
  const p2 = callList({ page: "2" }).items.map((t) => t.id);
  assert.ok(p1.every((id) => !p2.includes(id)));
});

test("先筛选再分页：total 是筛选后的总数", () => {
  const r = callList({ status: "done", pageSize: "2" });
  assert.equal(r.total, 5);
  assert.equal(r.items.length, 2);
  assert.ok(r.items.every((t) => t.status === "done"));
});
