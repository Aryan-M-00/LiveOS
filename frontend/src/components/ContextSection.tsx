import { useEffect, useState } from "react";
import type { Task, TaskContext } from "../types/planning";
import { CONTEXTS } from "../types/planning";

const CONTEXT_INFO: Record<
  TaskContext,
  { description: string; advice: string }
> = {
  College: {
    description: "Academic coursework, lectures, and assignments.",
    advice: "Prioritize deadlines and exam windows. Shorter, focused sessions work well.",
  },
  Personal: {
    description: "Side projects, hobbies, and self-improvement.",
    advice: "Flexible scheduling — protect deep work during your peak energy hours.",
  },
  Job: {
    description: "Professional deliverables and workplace responsibilities.",
    advice: "Align with meeting constraints. Batch communication outside focus blocks.",
  },
  Research: {
    description: "Papers, experiments, and long-form intellectual work.",
    advice: "Break into literature → method → results. Expect non-linear progress.",
  },
  Health: {
    description: "Fitness, recovery, and wellbeing routines.",
    advice: "Consistency beats intensity. Schedule around fixed commitments like gym.",
  },
};

export default function ContextSection() {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    window.liveOS.getTasks().then(setTasks);
  }, []);

  const grouped = CONTEXTS.map((context) => ({
    context,
    tasks: tasks.filter((t) => t.context === context),
    ...CONTEXT_INFO[context],
  }));

  const uncategorized = tasks.filter(
    (t) => !t.context || !CONTEXTS.includes(t.context)
  );

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">Context</h2>
        <p className="text-sm text-zinc-500 mt-1">
          Why are you doing each task? Advice changes based on context — college
          deadlines differ from personal projects or research.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {grouped.map(({ context, tasks: contextTasks, description, advice }) => (
          <div
            key={context}
            className="border border-zinc-800 rounded-xl p-5 bg-zinc-950/50"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-lg">{context}</h3>
              <span className="text-xs text-zinc-500">
                {contextTasks.length} task{contextTasks.length !== 1 ? "s" : ""}
              </span>
            </div>
            <p className="text-sm text-zinc-500 mt-2">{description}</p>
            <p className="text-xs text-zinc-600 mt-2 italic">{advice}</p>

            {contextTasks.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {contextTasks.map((task) => (
                  <li
                    key={task.id}
                    className="text-sm border border-zinc-800 rounded-lg px-3 py-2"
                  >
                    <span className="text-zinc-200">{task.title}</span>
                    {task.deadline && (
                      <span className="text-zinc-500 ml-2">· due {task.deadline}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-zinc-600 mt-4">No tasks in this context.</p>
            )}
          </div>
        ))}
      </div>

      {uncategorized.length > 0 && (
        <div className="border border-zinc-800 rounded-xl p-5 bg-zinc-950/50">
          <h3 className="font-medium">Uncategorized</h3>
          <ul className="mt-3 space-y-2">
            {uncategorized.map((task) => (
              <li key={task.id} className="text-sm text-zinc-400">
                {task.title}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
