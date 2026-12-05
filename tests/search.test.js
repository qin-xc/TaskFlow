// 第 7 课新增：标题搜索 keyword 的用例，逐条对演示里写下的搜索契约。
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { tasks, listTasks } = require("../src/api/tasks");

function callList(query = {}) {
  let payload;
  listTasks({ query }, { json(data) { payload = data; } });
  return payload;
}

test("带关键词时只返回标题命中的任务，total 跟着变小", () => {
  const payload = callList({ keyword: "登录" });
  assert.equal(payload.total, 1);
  assert.equal(payload.items[0].title, "修复登录页样式");
});

test("英文大小写不敏感：大小写不同的关键词命中同一条", () => {
  tasks.push({ id: 999, title: "Write API Doc", assignee: "小林", status: "todo", dueDate: "2026-11-26" });
  try {
    assert.equal(callList({ keyword: "api" }).total, 1);
    assert.equal(callList({ keyword: "API" }).total, 1);
  } finally {
    tasks.pop();
  }
});

test("不传 keyword 时返回全部任务，和搜索上线前一致", () => {
  assert.equal(callList().total, 25);
});

test("keyword 为空字符串或纯空格时，当作没有搜索", () => {
  assert.equal(callList({ keyword: "" }).total, 25);
  assert.equal(callList({ keyword: "   " }).total, 25);
});

test("没有命中时返回空列表、total 为 0，不报错", () => {
  const payload = callList({ keyword: "不存在的词" });
  assert.equal(payload.total, 0);
  assert.deepEqual(payload.items, []);
});

test("特殊字符按普通字符处理：百分号不报错、返回空列表", () => {
  const payload = callList({ keyword: "%" });
  assert.equal(payload.total, 0);
  assert.deepEqual(payload.items, []);
});

test("超长关键词不报错，返回空列表", () => {
  const payload = callList({ keyword: "题".repeat(200) });
  assert.equal(payload.total, 0);
  assert.deepEqual(payload.items, []);
});

test("搜索可以和状态筛选叠加", () => {
  const payload = callList({ keyword: "任务", status: "doing" });
  assert.ok(payload.items.length > 0);
  assert.ok(payload.items.every((t) => t.title.includes("任务") && t.status === "doing"));
});

test("搜索可以和分页叠加：先搜完再分页", () => {
  const page1 = callList({ keyword: "整理", page: 1, pageSize: 2 });
  const page2 = callList({ keyword: "整理", page: 2, pageSize: 2 });
  assert.equal(page1.total, 3);
  assert.equal(page1.items.length, 2);
  assert.equal(page2.items.length, 1);
});
