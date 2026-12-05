# AGENTS.md — TaskFlow 仓库规矩

在这间仓库里干活的 Agent，先读完这份文件，再动手。
命令一律照原文执行，不要自己翻译、不要猜。

## 项目介绍

TaskFlow 是 GitHub Copilot 与 Codex 课程的贯穿练习项目：一个零依赖的
任务管理小应用。后端接口在 src/api/，工具函数在 src/utils/，
前端组件源码在 web/，测试在 tests/，任务单文档在 docs/。

## 构建与运行

```bash
npm start
```

启动后打开 http://localhost:3000 ，任务接口在 /api/tasks，用户接口在 /api/users。

## 测试

```bash
npm test
```

Node 自带测试运行器。改完代码先跑这条命令，全绿才算完成；
把测试结果连同改动清单一起交回来。

## 代码风格与既有约定

- 日期：格式化与解析统一走 src/utils/date.js 的 formatDate，
  不许在前端或接口里另写一份。
- 所有返回给页面看的日期，一律用 formatDate 输出，格式 YYYY-MM-DD，
  不许在业务代码里手拼日期字符串。
- 列表接口的返回结构保持 { total, page, pageSize, items }；
  新字段只许在组装返回时派生，不许改既有字段的含义。
- 校验规则统一放在 src/api/validate.js，改校验只动这一个地方。

## 目录约定

- 接口放 src/api/，工具放 src/utils/，测试放 tests/，任务单放 docs/。
- 启动入口只有根目录的 server.js，不要再新增第二个入口。

## 禁区

- 不新增任何第三方依赖。
- 不修改任务数据的存储格式。

## 提交要求

- 提交前先跑 `npm test`，全绿再提交。
- 提交信息写清改了什么、为什么改；一次提交只做一件事。
