// 第 5 课新增：标题校验 validateTitle 的用例。
// 对应演示里的三条规则：为空报错、超过五十个字报错、含有特殊字符报错。
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { validateTitle } = require("../src/api/tasks");

test("正常标题校验通过", () => {
  assert.deepEqual(validateTitle("整理需求文档"), { ok: true });
});

test("带常用标点的标题校验通过", () => {
  assert.deepEqual(validateTitle("编写接口说明（第二版）"), { ok: true });
});

test("空标题报错：标题不能为空", () => {
  assert.deepEqual(validateTitle(""), { ok: false, error: "标题不能为空" });
});

test("纯空格标题按空标题处理", () => {
  assert.deepEqual(validateTitle("   "), { ok: false, error: "标题不能为空" });
});

test("恰好五十个字的标题校验通过", () => {
  assert.deepEqual(validateTitle("题".repeat(50)), { ok: true });
});

test("超过五十个字报错，并写明长度上限", () => {
  const result = validateTitle("题".repeat(51));
  assert.equal(result.ok, false);
  assert.match(result.error, /50/);
});

test("含有特殊字符的标题报错", () => {
  assert.deepEqual(validateTitle("修复<登录>问题"), {
    ok: false,
    error: "标题不能包含特殊字符",
  });
});
