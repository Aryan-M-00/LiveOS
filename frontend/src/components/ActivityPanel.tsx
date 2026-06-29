import { useEffect, useState } from "react";
import { formatDuration } from "../utils/formatTime";

type UsageSummary = {
  app: string;
  totalTime: number;
};

type CurrentActivity = {
  app: string;
  title: string;
};

export default function ActivityPanel() {
  const [currentActivity, setCurrentActivity] =
    useState<CurrentActivity | null>(null);
  const [usage, setUsage] = useState<UsageSummary[]>([]);

  useEffect(() => {
    async function loadSessions() {
      const sessions = await window.liveOS.getSessions();
      const grouped: Record<string, number> = {};

      sessions.forEach((session) => {
        grouped[session.app] = (grouped[session.app] ?? 0) + session.duration;
      });

      const summary = Object.entries(grouped)
        .map(([app, totalTime]) => ({ app, totalTime }))
        .sort((a, b) => b.totalTime - a.totalTime);

      setUsage(summary);
    }

    loadSessions();
    window.liveOS.onCurrentActivity((data) => setCurrentActivity(data));
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">Activity</h2>
        <p className="text-sm text-zinc-500 mt-1">
          Passive OS event collection — what you&apos;re doing right now.
        </p>
      </header>

      <div className="border border-zinc-800 rounded-xl p-5 bg-zinc-950/50">
        <h3 className="text-sm font-medium text-zinc-300 uppercase tracking-wide">
          Current Activity
        </h3>
        {currentActivity ? (
          <div className="mt-4 space-y-1">
            <p className="text-lg">{currentActivity.app}</p>
            <p className="text-sm text-zinc-400">{currentActivity.title}</p>
          </div>
        ) : (
          <p className="mt-4 text-zinc-500">Waiting for activity...</p>
        )}
      </div>

      <div className="border border-zinc-800 rounded-xl p-5 bg-zinc-950/50">
        <h3 className="text-sm font-medium text-zinc-300 uppercase tracking-wide">
          Usage Summary
        </h3>
        <div className="mt-4 space-y-3">
          {usage.length === 0 && (
            <p className="text-zinc-500 text-sm">No sessions recorded yet.</p>
          )}
          {usage.map((item) => (
            <div
              key={item.app}
              className="flex justify-between border-b border-zinc-900 pb-3 last:border-0"
            >
              <p>{item.app}</p>
              <p className="text-zinc-400">{formatDuration(item.totalTime)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
