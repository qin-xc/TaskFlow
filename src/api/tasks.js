// src/api/tasks.js — 任务列表接口
const { validateTitle, TITLE_MAX_LENGTH } = require("./validate");
const { today, compareDates, isDateBefore } = require("../utils/date");

const tasks = loadTasks();

// 优先级（第 6 课加的字段）：取值 high / medium / low 三档。
// 数据里还没标优先级的任务，组装返回时按默认档 medium 补上。
const DEFAULT_PRIORITY = "medium";

// 优先级的文字说明（第 11 课派生的字段）：把内部取值翻成高 / 中 / 低，
// 调用方不用再对着内部取值自己猜。空值、未知取值一律按默认档兜底。
const PRIORITY_TEXT = { high: "高", medium: "中", low: "低" };

function toPriorityText(priority) {
  return PRIORITY_TEXT[priority] ?? PRIORITY_TEXT[DEFAULT_PRIORITY];
}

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

  // 排序（第 13 课，次序：先筛选、再排序、最后分页）：
  // sort=dueDate 按截止日期升序、没日期的排最后；sort=priority 按优先级降序。
  // 两档都带上原始下标做次序兜底，保证相同键值时相对顺序稳定。
  // 不带 sort（或取值不认识）时顺序与原来完全一致——默认顺序是契约，不许变。
  const sort = req.query.sort;
  let ordered = filtered;
  if (sort === "dueDate" || sort === "priority") {
    const rank = { high: 0, medium: 1, low: 2 };
    ordered = filtered
      .map((t, i) => [t, i])
      .sort((a, b) => {
        if (sort === "dueDate") {
          const diff = compareDates(a[0].dueDate, b[0].dueDate);
          if (diff !== 0) return diff;
        } else {
          const diff =
            rank[a[0].priority ?? DEFAULT_PRIORITY] - rank[b[0].priority ?? DEFAULT_PRIORITY];
          if (diff !== 0) return diff;
        }
        return a[1] - b[1];
      })
      .map(([t]) => t);
  }

  // 分页参数：page 从 1 开始，pageSize 默认 20（任务单要求每页 20 条）。
  const page = Number(req.query.page) || 1;
  const pageSize = Number(req.query.pageSize) || 20;
  const start = (page - 1) * pageSize;

  // 组装返回：每条任务带上 priority（没标的按默认档补）与 priorityText，
  // 再派生 isOverdue（第 12 课）：截止日期早于今天、且还没完成，就算逾期。
  // isOverdue 是算出来的，不往数据里存。
  const todayStr = today();
  const items = ordered.slice(start, start + pageSize).map((t) => {
    const priority = t.priority ?? DEFAULT_PRIORITY;
    const isOverdue = isDateBefore(t.dueDate, todayStr) && t.status !== "done";
    return { ...t, priority, priorityText: toPriorityText(priority), isOverdue };
  });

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

// 批量删除（第 15 课执行第 13 课拆的第一张单，约定见 docs/任务单-批量删除-1-接口端点.md）：
// ids 逗号分隔；存在的删掉进 deleted，不存在的进 missing（不中断整批），
// 返回删完后的剩余总数 remaining。ids 缺失或为空时返回 error，不删任何数据。
function batchDeleteTasks(req, res) {
  const raw = (req.query.ids || "").trim();
  // 先剔掉空段再转数字：Number("") 是 0，混进来会把空参数当成 id=0。
  const ids = raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s !== "")
    .map(Number)
    .filter((n) => Number.isInteger(n));
  if (ids.length === 0) {
    return res.json({ error: "ids 不能为空" });
  }
  const deleted = [];
  const missing = [];
  for (const id of ids) {
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) {
      missing.push(id);
    } else {
      tasks.splice(idx, 1);
      deleted.push(id);
    }
  }
  res.json({ deleted, missing, remaining: tasks.length });
}

// 导出（第 20 课结业 Issue，决策见 docs/结业Issue预选单.md 与 docs/任务单-导入导出.md）：
// 格式定为 JSON，返回 { tasks: [...] }，就是数据里的原始记录，方便往返导入逐条核对。
function exportTasks(req, res) {
  res.json({ tasks: tasks.map((t) => ({ ...t })) });
}

// 导入：收导出格式的 JSON 文本（也接受裸数组）。
// 判重按「标题＋截止日期」：都相同才算重复，重复的跳过并在结果里报告条数；
// 只同标题、不同日期的，当作新任务导入。
// 字段对不上的条目（标题缺失或过不了校验、没负责人、没截止日期、状态或
// 优先级取值不合法）整条跳过，计入 invalid 并报告，不许默默吞掉。
// id 不收外部的：按现有最大 id 往后排，保证存储内唯一。
function importTasks(req, res) {
  let parsed;
  try {
    parsed = JSON.parse(req.body || "");
  } catch {
    return res.json({ error: "导入数据不是合法的 JSON" });
  }
  const incoming = Array.isArray(parsed) ? parsed : parsed.tasks;
  if (!Array.isArray(incoming)) {
    return res.json({ error: "导入数据里没有任务列表" });
  }
  let imported = 0;
  let skipped = 0;
  let invalid = 0;
  let nextId = tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;
  for (const item of incoming) {
    const status = item && item.status === undefined ? "todo" : item && item.status;
    const shapeOk =
      item &&
      typeof item.title === "string" &&
      validateTitle(item.title).ok &&
      typeof item.assignee === "string" &&
      item.assignee !== "" &&
      typeof item.dueDate === "string" &&
      item.dueDate !== "" &&
      ["todo", "doing", "done"].includes(status) &&
      (item.priority === undefined || ["high", "medium", "low"].includes(item.priority));
    if (!shapeOk) {
      invalid += 1;
      continue;
    }
    const dup = tasks.some((t) => t.title === item.title && t.dueDate === item.dueDate);
    if (dup) {
      skipped += 1;
      continue;
    }
    const task = {
      id: nextId++,
      title: item.title,
      assignee: item.assignee,
      status,
      dueDate: item.dueDate,
    };
    if (item.priority !== undefined) task.priority = item.priority;
    tasks.push(task);
    imported += 1;
  }
  res.json({ imported, skipped, invalid, total: tasks.length });
}

module.exports = {
  tasks,
  loadTasks,
  listTasks,
  validateTitle,
  TITLE_MAX_LENGTH,
  batchDeleteTasks,
  exportTasks,
  importTasks,
};
