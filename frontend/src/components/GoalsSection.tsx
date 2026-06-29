import { useEffect, useState } from "react";
import type { Task, TaskInput } from "../types/planning";
import {
  CONTEXTS,
  DIFFICULTIES,
  PRIORITIES,
} from "../types/planning";
import {
  buttonDanger,
  buttonPrimary,
  buttonSecondary,
  inputClass,
  labelClass,
  selectClass,
} from "./ui";

const emptyForm: TaskInput = {
  title: "",
  deadline: "",
  expectedOutcome: "",
  estimatedHours: null,
  priority: "Medium",
  difficulty: "Medium",
  canBeSplit: true,
  preferredWorkSession: 90,
  context: "Personal",
};

function priorityColor(priority: string | null) {
  if (priority === "High") return "text-red-400 bg-red-950/40 border-red-900/50";
  if (priority === "Low") return "text-blue-400 bg-blue-950/40 border-blue-900/50";
  return "text-amber-400 bg-amber-950/40 border-amber-900/50";
}

export default function GoalsSection() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [form, setForm] = useState<TaskInput>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  async function loadTasks() {
    const data = await window.liveOS.getTasks();
    setTasks(data);
  }

  useEffect(() => {
    loadTasks();
  }, []);

  function updateField<K extends keyof TaskInput>(key: K, value: TaskInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function startEdit(task: Task) {
    setEditingId(task.id);
    setForm({
      title: task.title,
      deadline: task.deadline ?? "",
      expectedOutcome: task.expectedOutcome ?? "",
      estimatedHours: task.estimatedHours,
      priority: task.priority ?? "Medium",
      difficulty: task.difficulty ?? "Medium",
      canBeSplit: task.canBeSplit,
      preferredWorkSession: task.preferredWorkSession ?? 90,
      context: task.context ?? "Personal",
    });
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;

    const payload: TaskInput = {
      ...form,
      title: form.title.trim(),
      deadline: form.deadline || null,
      expectedOutcome: form.expectedOutcome || null,
    };

    if (editingId) {
      await window.liveOS.updateTask(editingId, payload);
    } else {
      await window.liveOS.createTask(payload);
    }

    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
    loadTasks();
  }

  async function handleDelete(id: number) {
    await window.liveOS.deleteTask(id);
    if (editingId === id) {
      setShowForm(false);
      setEditingId(null);
    }
    loadTasks();
  }

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Goals</h2>
          <p className="text-sm text-zinc-500 mt-1">
            Define what success looks like. LiveOS uses this to understand your
            intent, not just your screen time.
          </p>
        </div>
        <button type="button" onClick={startCreate} className={buttonPrimary}>
          New Task
        </button>
      </header>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="border border-zinc-800 rounded-xl p-5 bg-zinc-950/50 space-y-4"
        >
          <h3 className="text-sm font-medium text-zinc-300">
            {editingId ? "Edit Task" : "Create Task"}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className={labelClass}>Task</label>
              <input
                className={inputClass}
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="Machine Learning Research Paper"
                required
              />
            </div>

            <div>
              <label className={labelClass}>Deadline</label>
              <input
                type="date"
                className={inputClass}
                value={form.deadline ?? ""}
                onChange={(e) => updateField("deadline", e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Estimated Hours</label>
              <input
                type="number"
                min={0}
                step={0.5}
                className={inputClass}
                value={form.estimatedHours ?? ""}
                onChange={(e) =>
                  updateField(
                    "estimatedHours",
                    e.target.value ? Number(e.target.value) : null
                  )
                }
                placeholder="25"
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Expected Outcome</label>
              <input
                className={inputClass}
                value={form.expectedOutcome ?? ""}
                onChange={(e) => updateField("expectedOutcome", e.target.value)}
                placeholder="Complete first draft"
              />
            </div>

            <div>
              <label className={labelClass}>Priority</label>
              <select
                className={selectClass}
                value={form.priority ?? "Medium"}
                onChange={(e) =>
                  updateField("priority", e.target.value as TaskInput["priority"])
                }
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Difficulty</label>
              <select
                className={selectClass}
                value={form.difficulty ?? "Medium"}
                onChange={(e) =>
                  updateField(
                    "difficulty",
                    e.target.value as TaskInput["difficulty"]
                  )
                }
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Can be split?</label>
              <select
                className={selectClass}
                value={form.canBeSplit ? "yes" : "no"}
                onChange={(e) =>
                  updateField("canBeSplit", e.target.value === "yes")
                }
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Preferred work session (min)</label>
              <input
                type="number"
                min={15}
                step={15}
                className={inputClass}
                value={form.preferredWorkSession ?? 90}
                onChange={(e) =>
                  updateField("preferredWorkSession", Number(e.target.value))
                }
              />
            </div>

            <div>
              <label className={labelClass}>Context</label>
              <select
                className={selectClass}
                value={form.context ?? "Personal"}
                onChange={(e) =>
                  updateField("context", e.target.value as TaskInput["context"])
                }
              >
                {CONTEXTS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button type="submit" className={buttonPrimary}>
              {editingId ? "Save Changes" : "Create Task"}
            </button>
            <button
              type="button"
              className={buttonSecondary}
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {tasks.length === 0 && (
          <p className="text-zinc-500 text-sm border border-dashed border-zinc-800 rounded-xl p-8 text-center">
            No tasks yet. Create your first goal to tell LiveOS what you&apos;re
            working toward.
          </p>
        )}

        {tasks.map((task) => (
          <div
            key={task.id}
            className="border border-zinc-800 rounded-xl p-5 bg-zinc-950/50"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-medium">{task.title}</h3>
                {task.expectedOutcome && (
                  <p className="text-sm text-zinc-400 mt-1">
                    Outcome: {task.expectedOutcome}
                  </p>
                )}
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  className={buttonSecondary}
                  onClick={() => startEdit(task)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className={buttonDanger}
                  onClick={() => handleDelete(task.id)}
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {task.priority && (
                <span
                  className={`text-xs px-2 py-1 rounded-md border ${priorityColor(task.priority)}`}
                >
                  {task.priority} priority
                </span>
              )}
              {task.difficulty && (
                <span className="text-xs px-2 py-1 rounded-md border border-zinc-700 text-zinc-400">
                  {task.difficulty}
                </span>
              )}
              {task.context && (
                <span className="text-xs px-2 py-1 rounded-md border border-zinc-700 text-zinc-400">
                  {task.context}
                </span>
              )}
              {task.deadline && (
                <span className="text-xs px-2 py-1 rounded-md border border-zinc-700 text-zinc-400">
                  Due {task.deadline}
                </span>
              )}
              {task.estimatedHours != null && (
                <span className="text-xs px-2 py-1 rounded-md border border-zinc-700 text-zinc-400">
                  ~{task.estimatedHours}h
                </span>
              )}
              {task.preferredWorkSession != null && (
                <span className="text-xs px-2 py-1 rounded-md border border-zinc-700 text-zinc-400">
                  {task.preferredWorkSession} min sessions
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
