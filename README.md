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

## 这些测试哪来的？

完成版共 12 条：`tasks.test.js` 6 条是初始版就有的项目自带回归网；
`date.test.js`、`pagination.test.js` 是完成版新增，分别对应第 1 课演示里
补全写出的 `formatDate` 和委派单加上的分页。都是随代码包提供的、不用你
写；「怎么让 AI 帮你生成测试、又怎么筛掉凑数的」是第 9 课的正题。
每个文件测什么，见 `tests/README.md`。
