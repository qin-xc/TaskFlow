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

## 这些测试哪来的？

完成版共 12 条：`tasks.test.js` 6 条是初始版就有的项目自带回归网；
`date.test.js`、`pagination.test.js` 是完成版新增，分别对应第 1 课演示里
补全写出的 `formatDate` 和委派单加上的分页。都是随代码包提供的、不用你
写；「怎么让 AI 帮你生成测试、又怎么筛掉凑数的」是第 9 课的正题。
每个文件测什么，见 `tests/README.md`。
