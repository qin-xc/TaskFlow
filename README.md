# TaskFlow（第 1 课完成版 · 按第 1 课画面对齐版）

第 1 课两个演示都做完之后的状态：

- `src/utils/date.js` 的 `formatDate` 已按 Copilot 幽灵补全的结果实现；
- `src/api/tasks.js` 的 `listTasks` 已按任务单加上分页：
  先筛选再分页，每页默认 20 条，返回 `{ total, page, pageSize, items }`；
- `web/TaskList.jsx` 已带翻页按钮，请求时带上分页参数。

结构与初始版（同包 `taskflow/`）一致，与第 1 课演示画面一致。

## 运行

```bash
npm test     # 运行测试（完成版 12 条，应全部通过）
npm start    # 启动后打开 http://localhost:3000/api/tasks
```

无第三方依赖，只需要 Node.js 18 以上。

## 接口说明

### 任务列表：GET /api/tasks

查询参数（都可省略，可任意组合，筛选与搜索先执行、再分页）：

| 参数 | 含义 | 备注 |
| --- | --- | --- |
| status | 按状态筛选 | 取值 todo / doing / done；传不存在的值返回空列表 |
| assignee | 按负责人筛选 | 与 users 接口里的 name 对应 |
| keyword | 按标题搜索（第 7 课） | 标题包含关键词即命中，英文大小写不敏感；不传或为空（含纯空格）当作不搜索；百分号、引号等特殊字符按普通字符处理 |
| page | 页码 | 从 1 开始，默认 1 |
| pageSize | 每页条数 | 默认 20 |

返回结构固定为 `{ total, page, pageSize, items }`：`total` 是筛选与搜索之后、
分页之前的总数；`items` 是当前页的任务数组，每条任务带
`id、title、assignee、status、dueDate、priority` 字段
（priority 取值 high / medium / low，没标的按 medium 返回，第 6 课）。
一条都没命中时返回空列表、`total` 为 0，不报错。

真实示例（先 `npm start`，再在另一个终端运行）：

```bash
curl "http://localhost:3000/api/tasks?keyword=登录"
# {"total":1,"page":1,"pageSize":20,"items":[{"id":3,"title":"修复登录页样式","assignee":"小林","status":"todo","priority":"medium","dueDate":"2026-11-06"}]}

curl "http://localhost:3000/api/tasks?status=done&pageSize=2&page=2"
# {"total":5,"page":2,"pageSize":2,"items":[{"id":11,"title":"整理用户反馈","assignee":"小王","status":"done","priority":"low","dueDate":"2026-10-25"},{"id":15,"title":"复核数据备份","assignee":"小陈","status":"done","priority":"medium","dueDate":"2026-10-27"}]}
```

### 批量删除：POST /api/tasks/batch-delete（第 15 课）

要删的 id 放在查询参数里、逗号分隔，如 `?ids=3,5,9`。返回
`{ deleted, missing, remaining }`：实际删掉的 id、传了但不存在的 id、
删完后还剩的任务总数。不存在的 id 只进 missing，不中断整批；
ids 缺失或为空时返回 `{ "error": "ids 不能为空" }`，不删任何数据。
约定原文见 `docs/任务单-批量删除-1-接口端点.md`。

### 导入导出：GET /api/tasks/export、POST /api/tasks/import（第 20 课）

格式为 JSON：导出返回 `{ tasks: [...] }`（数据里的原始记录）；
导入收同样的 JSON 文本，返回 `{ imported, skipped, invalid, total }`。
判重按「标题＋截止日期」：都相同才算重复、跳过并报告条数；
字段对不上的条目计入 invalid 并报告。约定原文见
`docs/任务单-导入导出.md`。

### 用户列表：GET /api/users

无参数，返回全部用户数组，字段为 `id、name`。任务的 assignee 与这里的 name 对应。

## 课次与标签索引

本仓库按课程进度逐课演进：每课一个提交、一个标签。
学到哪一课，就签出哪一课的标签看当时的代码：

```bash
git checkout lesson-07   # 例：第 7 课课末状态
```

| 课 | 课末里程碑 | 标签 |
| --- | --- | --- |
| 第 1 课 | 完成版对齐：formatDate 实现、列表分页（12 条测试） | lesson-01 |
| 第 2 课 | 环境搭建，无代码变更（同第 1 课） | lesson-02 |
| 第 3 课 | 写下「任务列表按标题搜索」任务单，只写不执行 | lesson-03 |
| 第 4 课 | 只读审查，无代码变更（同第 3 课） | lesson-04 |
| 第 5 课 | 标题校验 validateTitle，前端新建任务时拦截并提示 | lesson-05 |
| 第 6 课 | priority 字段进数据与接口（缺省 medium 组装时补） | lesson-06 |
| 第 7 课 | 标题搜索上线，与筛选、分页可组合 | lesson-07 |
| 第 8 课 | 校验逻辑抽成独立子模块 src/api/validate.js | lesson-08 |
| 第 9 课 | 搜索与筛选接口测试齐全，README 补接口说明 | lesson-09 |
| 第 10 课 | 优先级前端展示合入（PR 形式），模块二收官 | lesson-10 |
| 第 11 课 | priorityText 派生字段（高/中/低文字说明） | lesson-11 |
| 第 12 课 | isOverdue 派生字段（截止早于今天且未完成） | lesson-12 |
| 第 13 课 | sort 排序参数；批量删除拆成三张任务单，第一张进队列 | lesson-13 |
| 第 14 课 | AGENTS.md 入仓立规矩，同步 Copilot 自定义指令 | lesson-14 |
| 第 15 课 | 批量删除三张单全部落地（端点、多选、删后刷新） | lesson-15 |
| 第 16 课 | 日期处理统一收口到 src/utils/date.js，模块三收官 | lesson-16 |
| 第 17 课 | 结业 Issue 预选单封存（导入导出，先计划后委派） | lesson-17 |
| 第 18 课 | 人审 AI 代码，无代码变更（同第 17 课） | lesson-18 |
| 第 19 课 | 团队规范页与任务单模板入仓，结业项目启用 | lesson-19 |
| 第 20 课 | 导入导出上线，结业版本发布 | lesson-20 / v1.0 |

两处存档说明：

- 第 1 课的**初始版**（formatDate 留空、列表无分页）不在本仓库，
  在代码包 `taskflow_lesson01_code_v2.zip` 的 `taskflow/` 目录里；
  本仓库的 lesson-01 是第 1 课两个演示做完之后的完成版。
- 本仓库的**第一个提交**是早期扁平结构的存档（已作废），
  第二个提交起迁到现行结构，第三个提交（lesson-01）与定版代码包逐字节对齐。

## 这些测试哪来的？

完成版共 12 条：`tasks.test.js` 6 条是初始版就有的项目自带回归网；
`date.test.js`、`pagination.test.js` 是完成版新增，分别对应第 1 课演示里
补全写出的 `formatDate` 和委派单加上的分页。都是随代码包提供的、不用你
写；「怎么让 AI 帮你生成测试、又怎么筛掉凑数的」是第 9 课的正题。
每个文件测什么，见 `tests/README.md`。
