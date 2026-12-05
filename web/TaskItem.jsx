// web/TaskItem.jsx — 单条任务的渲染组件
import { formatDate } from "../src/utils/date.js";

// 优先级标记（第 10 课以 PR 形式合入）：三档显示各不相同，
// 强弱顺序按约定来——高最醒目、中次之、低最弱。
const PRIORITY_LABEL = { high: "高", medium: "中", low: "低" };

export default function TaskItem({ task, selected, onToggle }) {
  // 优先级为空（老数据没标）时按默认档 medium 显示，不让渲染出问题。
  const priority = task.priority ?? "medium";
  return (
    <li className="task-item">
      <input
        type="checkbox"
        checked={!!selected}
        onChange={() => onToggle && onToggle(task.id)}
      />
      <span className="task-title">{task.title}</span>
      <span className={`task-priority priority-${priority}`}>
        {PRIORITY_LABEL[priority] ?? PRIORITY_LABEL.medium}
      </span>
      <span className="task-assignee">{task.assignee}</span>
      <span className="task-status">{task.status}</span>
      <span className="task-due">{formatDate(task.dueDate)}</span>
    </li>
  );
}
