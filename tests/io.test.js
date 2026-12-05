// 第 20 课新增：导入导出的用例，对 docs/任务单-导入导出.md 的验收三条。
// 往返用例是真的导出再导入逐条比对，不是只断言返回成功。
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { tasks, exportTasks, importTasks, batchDeleteTasks } = require("../src/api/tasks");

function callExport() {
  let payload;
  exportTasks({ query: {} }, { json(data) { payload = data; } });
  return payload;
}

function callImport(body) {
  let payload;
  importTasks({ query: {}, body }, { json(data) { payload = data; } });
  return payload;
}

test("导出返回全部任务，字段与数据里一致", () => {
  const payload = callExport();
  assert.equal(payload.tasks.length, tasks.length);
  assert.deepEqual(payload.tasks[0], tasks[0]);
});

test("往返一致：原样导入自己导出的结果，全部判重跳过、一条不新增", () => {
  const exported = callExport();
  const before = tasks.length;
  const result = callImport(JSON.stringify(exported));
  assert.equal(result.imported, 0);
  assert.equal(result.skipped, exported.tasks.length);
  assert.equal(result.invalid, 0);
  assert.equal(tasks.length, before);
});

test("判重边界：同标题不同日期当新任务导入，同标题同日期才跳过", () => {
  const base = { title: "往返探针任务", assignee: "小林", status: "todo", dueDate: "2027-01-15" };
  const first = callImport(JSON.stringify({ tasks: [base] }));
  assert.equal(first.imported, 1);
  try {
    const diffDate = callImport(
      JSON.stringify({ tasks: [{ ...base, dueDate: "2027-01-16" }] })
    );
    assert.equal(diffDate.imported, 1, "只同标题不同日期，必须当新任务");
    const sameBoth = callImport(JSON.stringify({ tasks: [base] }));
    assert.equal(sameBoth.imported, 0);
    assert.equal(sameBoth.skipped, 1);
  } finally {
    const ids = tasks.filter((t) => t.title === "往返探针任务").map((t) => t.id);
    let p;
    batchDeleteTasks({ query: { ids: ids.join(",") } }, { json(d) { p = d; } });
    assert.equal(p.deleted.length, 2);
  }
});

test("判重报告可查：一批里混重复与新任务，imported 与 skipped 各归其位", () => {
  const existing = { ...tasks[0] };
  const fresh = { title: "报告探针新任务", assignee: "小王", status: "todo", dueDate: "2027-02-01" };
  const result = callImport(JSON.stringify({ tasks: [existing, existing, fresh] }));
  assert.equal(result.skipped, 2);
  assert.equal(result.imported, 1);
  const added = tasks.find((t) => t.title === "报告探针新任务");
  let p;
  batchDeleteTasks({ query: { ids: String(added.id) } }, { json(d) { p = d; } });
  assert.deepEqual(p.deleted, [added.id]);
});

test("字段对不上的条目计入 invalid 并报告，不混进数据", () => {
  const before = tasks.length;
  const result = callImport(
    JSON.stringify({
      tasks: [
        { title: "", assignee: "小林", dueDate: "2027-01-01" },
        { title: "缺负责人", dueDate: "2027-01-01" },
        { title: "状态不合法", assignee: "小林", status: "archived", dueDate: "2027-01-01" },
      ],
    })
  );
  assert.equal(result.invalid, 3);
  assert.equal(result.imported, 0);
  assert.equal(tasks.length, before);
});

test("不是合法 JSON 时返回 error", () => {
  const result = callImport("这不是 JSON");
  assert.equal(result.error, "导入数据不是合法的 JSON");
});
