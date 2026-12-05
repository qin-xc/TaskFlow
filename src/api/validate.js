// src/api/validate.js — 校验子模块
//
// 第 8 课小步重构的结果：校验逻辑从任务接口（src/api/tasks.js）里
// 抽成这个独立子模块，行为一字不变。往后改校验规则，只动这一个地方。

// 标题校验（第 5 课注释驱动写出的函数）：校验任务标题，分三种情况处理——
// 标题为空时报错、超过五十个字时报错、含有特殊字符时报错。
// 返回校验结果：通过为 { ok: true}，不通过为 { ok: false, error: 原因}。
const TITLE_MAX_LENGTH = 50;
// 标题里允许的字符：汉字、字母、数字、空格和常用标点；除此之外一律算特殊字符。
const TITLE_ALLOWED = /^[\u4e00-\u9fffA-Za-z0-9\s，。、；：？！·—…（）《》〈〉“”‘’\-_./+&%#@~～]+$/;

function validateTitle(title) {
if (typeof title!== "string" || title.trim() === "") {
return { ok: false, error: "标题不能为空"};
}
if ([...title].length > TITLE_MAX_LENGTH) {
return { ok: false, error: `标题不能超过 ${TITLE_MAX_LENGTH} 个字`};
}
if (!TITLE_ALLOWED.test(title)) {
return { ok: false, error: "标题不能包含特殊字符"};
}
return { ok: true};
}

module.exports = { validateTitle, TITLE_MAX_LENGTH};
