import { useEffect, useState } from "react";
import type { Constraint, ConstraintInput } from "../types/planning";
import {
  buttonDanger,
  buttonPrimary,
  buttonSecondary,
  inputClass,
  labelClass,
} from "./ui";

const SUGGESTIONS = [
  { label: "College 10–5", startTime: "10:00", endTime: "17:00" },
  { label: "Gym", startTime: "18:00", endTime: "19:30" },
  { label: "Exams", notes: "Block study time, no meetings" },
  { label: "Vacation", notes: "Unavailable for work tasks" },
  { label: "Meetings", startTime: "14:00", endTime: "16:00" },
];

const emptyForm: ConstraintInput = {
  label: "",
  startTime: "",
  endTime: "",
  notes: "",
};

export default function ConstraintsSection() {
  const [constraints, setConstraints] = useState<Constraint[]>([]);
  const [form, setForm] = useState<ConstraintInput>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  async function load() {
    const data = await window.liveOS.getConstraints();
    setConstraints(data);
  }

  useEffect(() => {
    load();
  }, []);

  function applySuggestion(suggestion: (typeof SUGGESTIONS)[number]) {
    setForm({
      label: suggestion.label,
      startTime: suggestion.startTime ?? "",
      endTime: suggestion.endTime ?? "",
      notes: suggestion.notes ?? "",
    });
    setEditingId(null);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.label.trim()) return;

    const payload: ConstraintInput = {
      label: form.label.trim(),
      startTime: form.startTime || null,
      endTime: form.endTime || null,
      notes: form.notes || null,
    };

    if (editingId) {
      await window.liveOS.updateConstraint(editingId, payload);
    } else {
      await window.liveOS.createConstraint(payload);
    }

    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    load();
  }

  function startEdit(constraint: Constraint) {
    setEditingId(constraint.id);
    setForm({
      label: constraint.label,
      startTime: constraint.startTime ?? "",
      endTime: constraint.endTime ?? "",
      notes: constraint.notes ?? "",
    });
    setShowForm(true);
  }

  async function handleDelete(id: number) {
    await window.liveOS.deleteConstraint(id);
    load();
  }

  function formatTimeRange(c: Constraint) {
    if (c.startTime && c.endTime) return `${c.startTime} – ${c.endTime}`;
    if (c.startTime) return `from ${c.startTime}`;
    if (c.endTime) return `until ${c.endTime}`;
    return null;
  }

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Constraints</h2>
          <p className="text-sm text-zinc-500 mt-1">
            Fixed commitments that block scheduling. Without constraints,
            scheduling advice is useless.
          </p>
        </div>
        <button
          type="button"
          className={buttonPrimary}
          onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(true);
          }}
        >
          Add Constraint
        </button>
      </header>

      <div className="border border-zinc-800 rounded-xl p-5 bg-zinc-950/50">
        <p className="text-xs font-medium text-zinc-400 uppercase tracking-wide mb-3">
          Quick add
        </p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s.label}
              type="button"
              className={buttonSecondary}
              onClick={() => applySuggestion(s)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="border border-zinc-800 rounded-xl p-5 bg-zinc-950/50 space-y-4"
        >
          <h3 className="text-sm font-medium text-zinc-300">
            {editingId ? "Edit Constraint" : "New Constraint"}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className={labelClass}>Label</label>
              <input
                className={inputClass}
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="College 10-5"
                required
              />
            </div>
            <div>
              <label className={labelClass}>Start time</label>
              <input
                type="time"
                className={inputClass}
                value={form.startTime ?? ""}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>End time</label>
              <input
                type="time"
                className={inputClass}
                value={form.endTime ?? ""}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Notes</label>
              <input
                className={inputClass}
                value={form.notes ?? ""}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Optional details"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button type="submit" className={buttonPrimary}>
              {editingId ? "Save" : "Add"}
            </button>
            <button
              type="button"
              className={buttonSecondary}
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {constraints.length === 0 && (
          <p className="text-zinc-500 text-sm border border-dashed border-zinc-800 rounded-xl p-8 text-center">
            No constraints defined. Add college hours, gym, exams, or meetings.
          </p>
        )}

        {constraints.map((c) => {
          const range = formatTimeRange(c);
          return (
            <div
              key={c.id}
              className="border border-zinc-800 rounded-xl p-5 bg-zinc-950/50 flex justify-between gap-4"
            >
              <div>
                <h3 className="font-medium">{c.label}</h3>
                {range && (
                  <p className="text-sm text-zinc-400 mt-1">{range}</p>
                )}
                {c.notes && (
                  <p className="text-sm text-zinc-500 mt-1">{c.notes}</p>
                )}
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  className={buttonSecondary}
                  onClick={() => startEdit(c)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className={buttonDanger}
                  onClick={() => handleDelete(c.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
