// src/api/tasks.js — 任务列表接口
const tasks = loadTasks();

// 标题校验（第 5 课注释驱动写出的函数）：校验任务标题，分三种情况处理——
// 标题为空时报错、超过五十个字时报错、含有特殊字符时报错。
// 返回校验结果：通过为 { ok: true }，不通过为 { ok: false, error: 原因 }。
const TITLE_MAX_LENGTH = 50;
// 标题里允许的字符：汉字、字母、数字、空格和常用标点；除此之外一律算特殊字符。
const TITLE_ALLOWED = /^[\u4e00-\u9fffA-Za-z0-9\s，。、；：？！·—…（）【】《》〈〉“”‘’\-_./+&%#@~～]+$/;

function validateTitle(title) {
  if (typeof title !== "string" || title.trim() === "") {
    return { ok: false, error: "标题不能为空" };
  }
  if ([...title].length > TITLE_MAX_LENGTH) {
    return { ok: false, error: `标题不能超过 ${TITLE_MAX_LENGTH} 个字` };
  }
  if (!TITLE_ALLOWED.test(title)) {
    return { ok: false, error: "标题不能包含特殊字符" };
  }
  return { ok: true };
}

// 优先级（第 6 课加的字段）：取值 high / medium / low 三档。
// 数据里还没标优先级的任务，组装返回时按默认档 medium 补上。
const DEFAULT_PRIORITY = "medium";

// 搜索契约（第 7 课执行第 3 课的任务单，契约先行）：
// 一、入口：不新开接口，在本接口上加查询参数 keyword。
// 二、匹配方式：标题里包含关键词就算命中，英文大小写不敏感。
// 三、空关键词：keyword 不传或为空（含纯空格），当作没有搜索。
// 四、无结果：一条都没命中时返回空列表、total 为 0，不报错、不凑数。
// 五、特殊字符：百分号、引号等一律按普通字符处理。
// 总规矩：返回结构不变，搜索能和状态/负责人筛选、分页叠加使用。
function listTasks(req, res) {
  const status = req.query.status;
  const assignee = req.query.assignee;
  const keyword = (req.query.keyword || "").trim();

  // 先按筛选参数过滤，再分页（任务单的约束：筛选行为不能变）。
  const filtered = tasks.filter((t) => {
    if (status && t.status !== status) return false;
    if (assignee && t.assignee !== assignee) return false;
    if (keyword && !t.title.toLowerCase().includes(keyword.toLowerCase())) return false;
    return true;
  });

  // 分页参数：page 从 1 开始，pageSize 默认 20（任务单要求每页 20 条）。
  const page = Number(req.query.page) || 1;
  const pageSize = Number(req.query.pageSize) || 20;
  const start = (page - 1) * pageSize;

  // 组装返回：每条任务带上 priority（没标的按默认档补），返回结构不变。
  const items = filtered
    .slice(start, start + pageSize)
    .map((t) => ({ ...t, priority: t.priority ?? DEFAULT_PRIORITY }));

  res.json({
    total: filtered.length,
    page,
    pageSize,
    items,
  });
}

// 演示数据：任务字段为标题（title）、负责人（assignee）、
// 状态（status：todo 待办 / doing 进行中 / done 已完成）、截止日期（dueDate）。
// priority（优先级：high / medium / low）是第 6 课加的字段，部分任务还没标，
// 没标的由 listTasks 组装返回时按默认档 medium 补上。
function loadTasks() {
  return [
    { id: 1, title: "整理需求文档", assignee: "小林", status: "done", dueDate: "2026-10-28" },
    { id: 2, title: "设计任务列表页", assignee: "小王", status: "doing", priority: "high", dueDate: "2026-11-05" },
    { id: 3, title: "修复登录页样式", assignee: "小林", status: "todo", priority: "medium", dueDate: "2026-11-06" },
    { id: 4, title: "编写接口说明", assignee: "小陈", status: "todo", dueDate: "2026-11-07" },
    { id: 5, title: "准备演示数据", assignee: "小王", status: "done", priority: "low", dueDate: "2026-10-30" },
    { id: 6, title: "联调任务接口", assignee: "小陈", status: "doing", priority: "high", dueDate: "2026-11-08" },
    { id: 7, title: "补齐单元测试", assignee: "小林", status: "todo", dueDate: "2026-11-10" },
    { id: 8, title: "优化首页加载速度", assignee: "小王", status: "todo", priority: "medium", dueDate: "2026-11-11" },
    { id: 9, title: "梳理权限模型", assignee: "小陈", status: "doing", dueDate: "2026-11-12" },
    { id: 10, title: "写发布检查清单", assignee: "小林", status: "todo", priority: "medium", dueDate: "2026-11-13" },
    { id: 11, title: "整理用户反馈", assignee: "小王", status: "done", priority: "low", dueDate: "2026-10-25" },
    { id: 12, title: "设计通知模板", assignee: "小陈", status: "todo", dueDate: "2026-11-14" },
    { id: 13, title: "排查导出失败问题", assignee: "小林", status: "doing", priority: "high", dueDate: "2026-11-15" },
    { id: 14, title: "补写更新日志", assignee: "小王", status: "todo", dueDate: "2026-11-16" },
    { id: 15, title: "复核数据备份", assignee: "小陈", status: "done", priority: "medium", dueDate: "2026-10-27" },
    { id: 16, title: "制定回滚预案", assignee: "小林", status: "todo", dueDate: "2026-11-17" },
    { id: 17, title: "整理图标资源", assignee: "小王", status: "todo", priority: "low", dueDate: "2026-11-18" },
    { id: 18, title: "评估新依赖风险", assignee: "小陈", status: "doing", priority: "high", dueDate: "2026-11-19" },
    { id: 19, title: "编写培训材料", assignee: "小林", status: "todo", dueDate: "2026-11-20" },
    { id: 20, title: "安排版本演示", assignee: "小王", status: "doing", dueDate: "2026-11-21" },
    { id: 21, title: "清理废弃分支", assignee: "小陈", status: "todo", priority: "medium", dueDate: "2026-11-22" },
    { id: 22, title: "更新部署脚本", assignee: "小林", status: "done", priority: "low", dueDate: "2026-10-29" },
    { id: 23, title: "统计接口耗时", assignee: "小王", status: "todo", priority: "high", dueDate: "2026-11-23" },
    { id: 24, title: "准备结项汇报", assignee: "小陈", status: "todo", dueDate: "2026-11-24" },
    { id: 25, title: "归档项目文档", assignee: "小林", status: "todo", priority: "low", dueDate: "2026-11-25" },
  ];
}

module.exports = { tasks, loadTasks, listTasks, validateTitle, TITLE_MAX_LENGTH };
