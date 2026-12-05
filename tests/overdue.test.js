// 第 12 课新增：派生字段 isOverdue 的用例。
// 规则：截止日期早于今天、且状态不是 done，才算逾期；今天到期不算逾期。
// 用相对今天算出的日期造临时任务，避免用例跟运行日期脱节。
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { tasks, listTasks } = require("../src/api/tasks");
const { formatDate } = require("../src/utils/date");

function callList(query = {}) {
  let payload;
  listTasks({ query }, { json(data) { payload = data; } });
  return payload;
}

function shiftDays(base, days) {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return formatDate(d);
}

test("返回的每条任务都带布尔型 isOverdue", () => {
  const { items } = callList({ pageSize: 25 });
  for (const t of items) {
    assert.equal(typeof t.isOverdue, "boolean", `任务 ${t.id} 缺 isOverdue`);
  }
});

test("逾期判定四种情况：过期未完成为 true，其余为 false", () => {
  const now = new Date();
  const probe = [
    { id: 901, title: "临时任务A", assignee: "测试员", status: "todo", dueDate: shiftDays(now, -1) },
    { id: 902, title: "临时任务B", assignee: "测试员", status: "done", dueDate: shiftDays(now, -1) },
    { id: 903, title: "临时任务C", assignee: "测试员", status: "todo", dueDate: shiftDays(now, 0) },
    { id: 904, title: "临时任务D", assignee: "测试员", status: "doing", dueDate: shiftDays(now, 1) },
  ];
  tasks.push(...probe);
  try {
    const { items } = callList({ assignee: "测试员" });
    const byId = new Map(items.map((t) => [t.id, t.isOverdue]));
    assert.equal(byId.get(901), true, "过期且未完成应为 true");
    assert.equal(byId.get(902), false, "过期但已完成应为 false");
    assert.equal(byId.get(903), false, "今天到期不算逾期");
    assert.equal(byId.get(904), false, "还没到期不算逾期");
  } finally {
    tasks.splice(tasks.length - probe.length, probe.length);
  }
});
