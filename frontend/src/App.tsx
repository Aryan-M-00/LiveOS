import { useState } from "react";
import ActivityPanel from "./components/ActivityPanel";
import ConstraintsSection from "./components/ConstraintsSection";
import ContextSection from "./components/ContextSection";
import EnergySection from "./components/EnergySection";
import GoalsSection from "./components/GoalsSection";
import Sidebar, { type Section } from "./components/Sidebar";
import TaskBreakdownSection from "./components/TaskBreakdownSection";

function renderSection(section: Section) {
  switch (section) {
    case "activity":
      return <ActivityPanel />;
    case "goals":
      return <GoalsSection />;
    case "breakdown":
      return <TaskBreakdownSection />;
    case "context":
      return <ContextSection />;
    case "constraints":
      return <ConstraintsSection />;
    case "energy":
      return <EnergySection />;
  }
}

export default function App() {
  const [section, setSection] = useState<Section>("goals");

  return (
    <div className="bg-black text-white min-h-screen flex">
      <Sidebar active={section} onChange={setSection} />
      <main className="flex-1 overflow-y-auto p-8 max-w-4xl">
        {renderSection(section)}
      </main>
    </div>
  );
}
