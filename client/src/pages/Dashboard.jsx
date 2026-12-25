import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Trash2, Pencil, Check, X, ListTodo, CircleCheck, Clock3, AlertCircle } from "lucide-react";
import api from "../api";
const empty = { title: "", description: "", status: "Pending", priority: "Medium", dueDate: "" };
export default function Dashboard() {
  const [tasks, setTasks] = useState([]); const [form, setForm] = useState(empty); const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState("All"); const [search, setSearch] = useState(""); const [showForm, setShowForm] = useState(false); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function load() { try { const { data } = await api.get("/tasks"); setTasks(data.tasks); } catch (e) { setError(e.response?.data?.message || "Unable to load tasks."); } }
  useEffect(() => { load(); }, []);
  const filtered = useMemo(() => tasks.filter(t => (filter === "All" || t.status === filter) && `${t.title} ${t.description}`.toLowerCase().includes(search.toLowerCase())), [tasks, filter, search]);
  const stats = [{ label: "Total tasks", value: tasks.length, icon: ListTodo, tone: "purple" }, { label: "In progress", value: tasks.filter(t => t.status === "In Progress").length, icon: Clock3, tone: "blue" }, { label: "Completed", value: tasks.filter(t => t.status === "Completed").length, icon: CircleCheck, tone: "green" }, { label: "High priority", value: tasks.filter(t => t.priority === "High" && t.status !== "Completed").length, icon: AlertCircle, tone: "orange" }];
  function startEdit(task) { setEditing(task._id); setForm({ title: task.title, description: task.description || "", status: task.status, priority: task.priority, dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "" }); setShowForm(true); }
  function reset() { setForm(empty); setEditing(null); setShowForm(false); }
  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const payload = { ...form, dueDate: form.dueDate || null };
      if (editing) await api.put(`/tasks/${editing}`, payload); else await api.post("/tasks", payload);
      reset(); await load();
    } catch (e) { setError(e.response?.data?.message || "Could not save task."); } finally { setBusy(false); }
  }
  async function remove(id) { if (!window.confirm("Delete this task?")) return; try { await api.delete(`/tasks/${id}`); load(); } catch (e) { setError(e.response?.data?.message || "Delete failed."); } }
  async function changeStatus(task, status) { try { await api.put(`/tasks/${task._id}`, { status }); load(); } catch (e) { setError(e.response?.data?.message || "Update failed."); } }
  return <div>
    <div className="page-heading"><div><p className="eyebrow">OVERVIEW</p><h1>Task Manager</h1><p className="muted">Plan your work, track progress, and get things done.</p></div><button className="primary-btn" onClick={() => { reset(); setShowForm(true); }}><Plus size={18}/> New task</button></div>
    <div className="stats-grid">{stats.map(s => <div className="stat-card" key={s.label}><div className={`stat-icon ${s.tone}`}><s.icon size={20}/></div><div><p>{s.label}</p><strong>{s.value}</strong></div></div>)}</div>
    {showForm && <section className="panel form-panel"><div className="panel-heading"><div><h2>{editing ? "Edit task" : "Create a task"}</h2><p className="muted">Add details and choose a priority.</p></div><button className="icon-btn" onClick={reset}><X size={19}/></button></div>
      <form className="task-form" onSubmit={submit}>
        <label className="wide">Task title<input value={form.title} onChange={e => setForm({...form,title:e.target.value})} placeholder="What needs to be done?" required maxLength="120"/></label>
        <label className="wide">Description<textarea value={form.description} onChange={e => setForm({...form,description:e.target.value})} placeholder="Add a few details..." rows="2"/></label>
        <label>Status<select value={form.status} onChange={e => setForm({...form,status:e.target.value})}><option>Pending</option><option>In Progress</option><option>Completed</option></select></label>
        <label>Priority<select value={form.priority} onChange={e => setForm({...form,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label>
        <label>Due date<input type="date" value={form.dueDate} onChange={e => setForm({...form,dueDate:e.target.value})}/></label>
        <div className="form-actions"><button type="button" className="secondary-btn" onClick={reset}>Cancel</button><button className="primary-btn" disabled={busy}>{busy ? "Saving..." : editing ? "Save changes" : "Add task"}</button></div>
      </form>
    </section>}
    <section className="panel tasks-panel"><div className="panel-heading"><div><h2>Your tasks</h2><p className="muted">{filtered.length} task{filtered.length !== 1 ? "s" : ""} shown</p></div><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..."/></div></div>
      <div className="filter-row">{["All","Pending","In Progress","Completed"].map(f => <button key={f} onClick={() => setFilter(f)} className={`filter-btn ${filter===f?"active":""}`}>{f}</button>)}</div>
      {error && <div className="error-msg">{error}</div>}
      {filtered.length === 0 ? <div className="empty-state"><div className="empty-icon"><ListTodo size={25}/></div><h3>No tasks found</h3><p>{search || filter !== "All" ? "Try changing your search or filter." : "Create your first task to get started."}</p></div> :
      <div className="task-list">{filtered.map(task => <article className="task-item" key={task._id}>
        <button className={`task-check ${task.status==="Completed"?"checked":""}`} onClick={() => changeStatus(task, task.status==="Completed"?"Pending":"Completed")} title="Toggle completed">{task.status==="Completed" && <Check size={14}/>}</button>
        <div className="task-main"><h3 className={task.status==="Completed"?"done":""}>{task.title}</h3>{task.description && <p>{task.description}</p>}<div className="task-meta"><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority} priority</span><span className={`status ${task.status.toLowerCase().replace(" ","-")}`}>{task.status}</span>{task.dueDate && <span>Due {new Date(task.dueDate).toLocaleDateString()}</span>}</div></div>
        <div className="task-actions"><button className="icon-btn" title="Edit" onClick={() => startEdit(task)}><Pencil size={16}/></button><button className="icon-btn danger" title="Delete" onClick={() => remove(task._id)}><Trash2 size={16}/></button></div>
      </article>)}</div>}
    </section>
  </div>;
}