// 第 15 课新增：批量删除端点的用例，对第一张单的接口约定逐条验。
// 只删测试自己造的临时任务，不动种子数据。
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { tasks, listTasks, batchDeleteTasks } = require("../src/api/tasks");

function callDelete(query = {}) {
  let payload;
  batchDeleteTasks({ query }, { json(data) { payload = data; } });
  return payload;
}

function callList(query = {}) {
  let payload;
  listTasks({ query }, { json(data) { payload = data; } });
  return payload;
}

function addProbes() {
  const probes = [
    { id: 951, title: "临时任务甲", assignee: "删除测试", status: "todo", dueDate: "2026-11-26" },
    { id: 952, title: "临时任务乙", assignee: "删除测试", status: "doing", dueDate: "2026-11-27" },
    { id: 953, title: "临时任务丙", assignee: "删除测试", status: "todo", dueDate: "2026-11-28" },
  ];
  tasks.push(...probes);
  return probes;
}

test("一次删多条：deleted 是删掉的 id，remaining 是删完的总数", () => {
  addProbes();
  const before = tasks.length;
  const payload = callDelete({ ids: "951,952" });
  assert.deepEqual(payload.deleted, [951, 952]);
  assert.deepEqual(payload.missing, []);
  assert.equal(payload.remaining, before - 2);
  // 删完再查列表，被删的任务不再出现（953 还在，手动清掉）
  assert.deepEqual(callList({ assignee: "删除测试" }).items.map((t) => t.id), [953]);
  callDelete({ ids: "953" });
});

test("混一个不存在的 id：存在的照删，不存在的进 missing，不中断", () => {
  addProbes();
  const payload = callDelete({ ids: "951,9999,952" });
  assert.deepEqual(payload.deleted, [951, 952]);
  assert.deepEqual(payload.missing, [9999]);
  callDelete({ ids: "953" });
});

test("ids 缺失时返回 error，不删任何数据", () => {
  const before = tasks.length;
  const payload = callDelete({});
  assert.equal(payload.error, "ids 不能为空");
  assert.equal(tasks.length, before);
});

test("ids 为空字符串时返回 error，不删任何数据", () => {
  const before = tasks.length;
  const payload = callDelete({ ids: "" });
  assert.equal(payload.error, "ids 不能为空");
  assert.equal(tasks.length, before);
});
