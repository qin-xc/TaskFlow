// 项目自带回归网，随代码包提供，不用你自己写。
// 测任务列表接口的存量行为（筛选等）；完成版里它与 date、pagination 两套合计 12 条。
// 第 4 课起视频里反复跑的「现有测试」，主体就是这一套。
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { tasks, listTasks } = require("../src/api/tasks");

// 用假的 req / res 直接调用接口处理函数，不用真的起服务。
function callList(query = {}) {
  let payload;
  listTasks({ query }, { json(data) { payload = data; } });
  // 完成版返回分页结构 { total, page, pageSize, items }，
  // 这里取 items，保证第 1 课原来的筛选断言原样复用。
  return Array.isArray(payload) ? payload : payload.items;
}

test("不传筛选参数时返回第一页（分页后每页 20 条，全部任务共 25 条）", () => {
  assert.equal(tasks.length, 25);
  assert.equal(callList().length, 20);
});

test("按状态筛选只返回该状态的任务", () => {
  const list = callList({ status: "done" });
  assert.ok(list.length > 0);
  assert.ok(list.every((t) => t.status === "done"));
});

test("按负责人筛选只返回该负责人的任务", () => {
  const list = callList({ assignee: "小王" });
  assert.ok(list.length > 0);
  assert.ok(list.every((t) => t.assignee === "小王"));
});

test("状态与负责人可以组合筛选", () => {
  const list = callList({ status: "todo", assignee: "小林" });
  assert.ok(list.every((t) => t.status === "todo" && t.assignee === "小林"));
});

test("不存在的负责人返回空列表", () => {
  assert.equal(callList({ assignee: "不存在的人" }).length, 0);
});

test("每条任务都有标题、负责人、状态和截止日期", () => {
  for (const t of tasks) {
    assert.ok(t.title && t.assignee && t.status && t.dueDate, `任务 ${t.id} 字段不全`);
  }
});
