# Copilot 自定义指令（与 AGENTS.md 同步的最小集）

- 测试命令（原文照抄）：`npm test`，全绿才算完成。
- 日期约定：格式化与解析统一走 src/utils/date.js 的 formatDate；
  返回给页面看的日期一律用 formatDate 输出，格式 YYYY-MM-DD，
  不许在业务代码里手拼日期字符串。
- 禁区：不新增任何第三方依赖；不修改任务数据的存储格式。
