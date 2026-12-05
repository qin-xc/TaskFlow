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
  const [selected, setSelected] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [importReport, setImportReport] = useState("");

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

  // 多选（第 15 课第二张单）：勾选状态只存前端，不往任务数据里加字段。
  function toggleSelect(id) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  // 批量删除（第二张单的入口＋第三张单的删后刷新）：走第一张单的端点约定，
  // 删完清掉勾选、重新拉列表；筛选与搜索条件保持不变。
  function handleBatchDelete() {
    fetch(`/api/tasks/batch-delete?ids=${selected.join(",")}`, { method: "POST" })
      .then((r) => r.json())
      .then(() => {
        setSelected([]);
        setRefreshKey((k) => k + 1);
      });
  }

  // 导入导出（第 20 课）：导出直接下 JSON 文件；导入选文件读入后 POST，
  // 回来把导入/跳过/无效的条数亮在页面上——判重报告要可查，不许默默吞掉。
  function handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    file
      .text()
      .then((text) =>
        fetch("/api/tasks/import", { method: "POST", body: text }).then((r) => r.json())
      )
      .then((result) => {
        if (result.error) {
          setImportReport(`导入失败：${result.error}`);
        } else {
          setImportReport(
            `导入 ${result.imported} 条，跳过重复 ${result.skipped} 条，无效 ${result.invalid} 条`
          );
          setRefreshKey((k) => k + 1);
        }
        e.target.value = "";
      });
  }

  useEffect(() => {
    const params = new URLSearchParams({ page, pageSize: 20 });
    if (status) params.set("status", status);
    if (keyword) params.set("keyword", keyword);
    fetch(`/api/tasks?${params}`)
      .then((r) => r.json())
      .then(setData);
  }, [status, page, keyword, refreshKey]);

  // 第三张单：当前页被删空时，页码自动回退到有效的页，不停在空白页。
  useEffect(() => {
    if (data.items.length === 0 && page > 1) setPage(page - 1);
  }, [data, page]);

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
      <button disabled={selected.length === 0} onClick={handleBatchDelete}>
        删除所选（{selected.length}）
      </button>
      <a href="/api/tasks/export" download="taskflow-export.json">
        导出 JSON
      </a>
      <label>
        导入 JSON
        <input type="file" accept=".json,application/json" onChange={handleImport} />
      </label>
      {importReport && <p className="import-report">{importReport}</p>}
      <ul>
        {data.items.map((t) => (
          <TaskItem
            key={t.id}
            task={t}
            selected={selected.includes(t.id)}
            onToggle={toggleSelect}
          />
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
