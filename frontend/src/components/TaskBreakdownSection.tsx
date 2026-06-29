import { useEffect, useState } from "react";
import type { Task, TaskStep } from "../types/planning";
import { buttonDanger, buttonPrimary, buttonSecondary, inputClass } from "./ui";

export default function TaskBreakdownSection() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [steps, setSteps] = useState<TaskStep[]>([]);
  const [newStepTitle, setNewStepTitle] = useState("");

  async function loadTasks() {
    const data = await window.liveOS.getTasks();
    setTasks(data);
    if (data.length > 0 && selectedTaskId === null) {
      setSelectedTaskId(data[0].id);
    }
  }

  async function loadSteps(taskId: number) {
    const data = await window.liveOS.getTaskSteps(taskId);
    setSteps(data);
  }

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    if (selectedTaskId !== null) {
      loadSteps(selectedTaskId);
    } else {
      setSteps([]);
    }
  }, [selectedTaskId]);

  async function handleAddStep(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTaskId || !newStepTitle.trim()) return;

    await window.liveOS.createTaskStep(selectedTaskId, newStepTitle.trim());
    setNewStepTitle("");
    loadSteps(selectedTaskId);
  }

  async function toggleStep(step: TaskStep) {
    await window.liveOS.updateTaskStep(step.id, {
      completed: !step.completed,
    });
    if (selectedTaskId) loadSteps(selectedTaskId);
  }

  async function deleteStep(id: number) {
    await window.liveOS.deleteTaskStep(id);
    if (selectedTaskId) loadSteps(selectedTaskId);
  }

  async function moveStep(index: number, direction: "up" | "down") {
    if (!selectedTaskId) return;
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= steps.length) return;

    const orderedIds = steps.map((s) => s.id);
    [orderedIds[index], orderedIds[target]] = [
      orderedIds[target],
      orderedIds[index],
    ];

    const reordered = await window.liveOS.reorderTaskSteps(
      selectedTaskId,
      orderedIds
    );
    setSteps(reordered);
  }

  const selectedTask = tasks.find((t) => t.id === selectedTaskId);

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">Task Breakdown</h2>
        <p className="text-sm text-zinc-500 mt-1">
          Break work into granular steps. Guidance works better when tasks are
          specific and actionable.
        </p>
      </header>

      {tasks.length === 0 ? (
        <p className="text-zinc-500 text-sm border border-dashed border-zinc-800 rounded-xl p-8 text-center">
          Create a goal first, then break it into steps here.
        </p>
      ) : (
        <>
          <div className="border border-zinc-800 rounded-xl p-5 bg-zinc-950/50">
            <label className="block text-xs font-medium text-zinc-400 mb-2">
              Select task
            </label>
            <select
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
              value={selectedTaskId ?? ""}
              onChange={(e) => setSelectedTaskId(Number(e.target.value))}
            >
              {tasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
            </select>

            {selectedTask && (
              <p className="text-sm text-zinc-500 mt-3">
                {selectedTask.expectedOutcome
                  ? `Goal: ${selectedTask.expectedOutcome}`
                  : "Add an expected outcome in Goals for clearer guidance."}
              </p>
            )}
          </div>

          <form
            onSubmit={handleAddStep}
            className="flex gap-2 border border-zinc-800 rounded-xl p-4 bg-zinc-950/50"
          >
            <input
              className={inputClass}
              value={newStepTitle}
              onChange={(e) => setNewStepTitle(e.target.value)}
              placeholder="e.g. Read papers, Extract features..."
            />
            <button type="submit" className={buttonPrimary}>
              Add Step
            </button>
          </form>

          <div className="border border-zinc-800 rounded-xl p-5 bg-zinc-950/50">
            {steps.length === 0 ? (
              <p className="text-zinc-500 text-sm text-center py-4">
                No steps yet. Add the first sub-task above.
              </p>
            ) : (
              <div className="space-y-0">
                {steps.map((step, index) => (
                  <div key={step.id}>
                    <div
                      className={`flex items-center gap-3 py-3 ${
                        step.completed ? "opacity-60" : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={step.completed}
                        onChange={() => toggleStep(step)}
                        className="rounded border-zinc-600"
                      />
                      <span
                        className={`flex-1 text-sm ${
                          step.completed ? "line-through text-zinc-500" : ""
                        }`}
                      >
                        {step.title}
                      </span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          className={buttonSecondary}
                          onClick={() => moveStep(index, "up")}
                          disabled={index === 0}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className={buttonSecondary}
                          onClick={() => moveStep(index, "down")}
                          disabled={index === steps.length - 1}
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className={buttonDanger}
                          onClick={() => deleteStep(step.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    {index < steps.length - 1 && (
                      <div className="flex justify-center text-zinc-700 text-lg leading-none py-1">
                        ↓
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
