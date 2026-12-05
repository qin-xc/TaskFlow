// web/TaskList.jsx — 任务列表组件
import { useEffect, useState } from "react";
import TaskItem from "./TaskItem.jsx";
import { validateTitle } from "../src/api/tasks.js";

export default function TaskList() {
  const [data, setData] = useState({ total: 0, page: 1, pageSize: 20, items: [] });
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [newTitle, setNewTitle] = useState("");
  const [titleError, setTitleError] = useState("");
  const [keyword, setKeyword] = useState("");

  // 新建任务时标题先过校验（第 5 课）：不合法就拦下提交，
  // 在输入框下面给出明确提示；通过时不提示、直接放行。
  function handleCreate(e) {
    e.preventDefault();
    const result = validateTitle(newTitle);
    if (!result.ok) {
      setTitleError(result.error);
      return;
    }
    setTitleError("");
    setNewTitle("");
  }

  useEffect(() => {
    const params = new URLSearchParams({ page, pageSize: 20 });
    if (status) params.set("status", status);
    if (keyword) params.set("keyword", keyword);
    fetch(`/api/tasks?${params}`)
      .then((r) => r.json())
      .then(setData);
  }, [status, page, keyword]);

  const totalPages = Math.max(1, Math.ceil(data.total / data.pageSize));

  return (
    <section>
      <form onSubmit={handleCreate}>
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="新建任务的标题"
        />
        <button type="submit">保存</button>
        {titleError && <p className="title-error">{titleError}</p>}
      </form>
      <input
        value={keyword}
        onChange={(e) => {
          setKeyword(e.target.value);
          setPage(1);
        }}
        placeholder="按标题搜索"
      />
      <select
        value={status}
        onChange={(e) => {
          setStatus(e.target.value);
          setPage(1);
        }}
      >
        <option value="">全部状态</option>
        <option value="todo">待办</option>
        <option value="doing">进行中</option>
        <option value="done">已完成</option>
      </select>
      <ul>
        {data.items.map((t) => (
          <TaskItem key={t.id} task={t} />
        ))}
      </ul>
      {data.items.length === 0 && <p className="no-result">暂无匹配任务</p>}
      <div className="pager">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          上一页
        </button>
        <span>
          第 {page} / {totalPages} 页（共 {data.total} 条）
        </span>
        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
          下一页
        </button>
      </div>
    </section>
  );
}
