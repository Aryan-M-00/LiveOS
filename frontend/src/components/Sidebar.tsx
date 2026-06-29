type Section =
  | "activity"
  | "goals"
  | "breakdown"
  | "context"
  | "constraints"
  | "energy";

const NAV_ITEMS: { id: Section; label: string; description: string }[] = [
  { id: "activity", label: "Activity", description: "Live tracking" },
  { id: "goals", label: "Goals", description: "Define success" },
  { id: "breakdown", label: "Breakdown", description: "Granular steps" },
  { id: "context", label: "Context", description: "Why it matters" },
  { id: "constraints", label: "Constraints", description: "Schedule limits" },
  { id: "energy", label: "Energy", description: "Focus patterns" },
];

type Props = {
  active: Section;
  onChange: (section: Section) => void;
};

export default function Sidebar({ active, onChange }: Props) {
  return (
    <aside className="w-56 shrink-0 border-r border-zinc-800 bg-zinc-950 p-4 flex flex-col gap-1">
      <div className="mb-6 px-2">
        <h1 className="text-xl font-bold tracking-tight">liveOS</h1>
        <p className="text-xs text-zinc-500 mt-1">Presence & planning</p>
      </div>

      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`text-left rounded-lg px-3 py-2.5 transition-colors ${
                isActive
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
              }`}
            >
              <span className="block text-sm font-medium">{item.label}</span>
              <span className="block text-xs text-zinc-500 mt-0.5">
                {item.description}
              </span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export type { Section };
