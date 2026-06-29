import { useEffect, useState } from "react";
import type { EnergyPreference } from "../types/planning";
import { ENERGY_LEVELS, TIME_OF_DAY } from "../types/planning";
import { buttonPrimary, labelClass, selectClass } from "./ui";

const DEFAULT_PREFERENCES: EnergyPreference[] = [
  { timeOfDay: "Morning", energyLevel: "High focus" },
  { timeOfDay: "Afternoon", energyLevel: "Medium" },
  { timeOfDay: "Night", energyLevel: "Creative" },
];

const TIME_DESCRIPTIONS: Record<string, string> = {
  Morning: "Early hours — best for deep, focused work",
  Afternoon: "Mid-day — moderate energy, good for collaboration",
  Night: "Evening — creative thinking and lighter tasks",
};

export default function EnergySection() {
  const [preferences, setPreferences] =
    useState<EnergyPreference[]>(DEFAULT_PREFERENCES);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    window.liveOS.getEnergyPreferences().then(setPreferences);
  }, []);

  function updatePreference(
    timeOfDay: EnergyPreference["timeOfDay"],
    energyLevel: string
  ) {
    setPreferences((prev) =>
      prev.map((p) =>
        p.timeOfDay === timeOfDay ? { ...p, energyLevel } : p
      )
    );
    setSaved(false);
  }

  async function handleSave() {
    const result = await window.liveOS.saveEnergyPreferences(preferences);
    setPreferences(result);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">Energy Preference</h2>
        <p className="text-sm text-zinc-500 mt-1">
          Tell LiveOS when you focus best. Later, it can verify this against
          your actual behavior patterns.
        </p>
      </header>

      <div className="border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950/50">
        {TIME_OF_DAY.map((time, index) => {
          const pref = preferences.find((p) => p.timeOfDay === time);
          return (
            <div
              key={time}
              className={`p-5 flex flex-col sm:flex-row sm:items-center gap-4 ${
                index < TIME_OF_DAY.length - 1 ? "border-b border-zinc-800" : ""
              }`}
            >
              <div className="sm:w-40 shrink-0">
                <h3 className="font-medium">{time}</h3>
                <p className="text-xs text-zinc-500 mt-1">
                  {TIME_DESCRIPTIONS[time]}
                </p>
              </div>

              <div className="flex-1">
                <label className={labelClass}>Energy level</label>
                <select
                  className={selectClass}
                  value={pref?.energyLevel ?? "Medium"}
                  onChange={(e) => updatePreference(time, e.target.value)}
                >
                  {ENERGY_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:w-32 text-right">
                <span
                  className={`inline-block text-xs px-2 py-1 rounded-md border border-zinc-700 text-zinc-400`}
                >
                  {pref?.energyLevel}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <button type="button" onClick={handleSave} className={buttonPrimary}>
          Save Preferences
        </button>
        {saved && (
          <span className="text-sm text-green-500">Saved to database</span>
        )}
      </div>

      <div className="border border-zinc-800 rounded-xl p-5 bg-zinc-950/50">
        <h3 className="text-sm font-medium text-zinc-300">How this is used</h3>
        <ul className="mt-3 space-y-2 text-sm text-zinc-500">
          <li>· Schedule hard tasks during your high-focus windows</li>
          <li>· Place creative work in evening slots if that&apos;s your pattern</li>
          <li>· Cross-reference with passive activity data over time</li>
        </ul>
      </div>
    </div>
  );
}
