// web/TaskItem.jsx — 单条任务的渲染组件
import { formatDate } from "../src/utils/date.js";

export default function TaskItem({ task }) {
  return (
    <li className="task-item">
      <span className="task-title">{task.title}</span>
      <span className="task-assignee">{task.assignee}</span>
      <span className="task-status">{task.status}</span>
      <span className="task-due">{formatDate(task.dueDate)}</span>
    </li>
  );
}
