import { useState } from "react";
import { useRunNow } from "./hooks/useRunNow";
import Dashboard from "./components/dashboard/Dashboard";
import JobDiscovery from "./components/jobs/JobDiscovery";
import ResumeEditor from "./components/resume/ResumeEditor";
import Outreach from "./components/outreach/Outreach";
import Tracker from "./components/tracker/Tracker";
import Schedule from "./components/schedule/Schedule";
import Logs from "./components/logs/Logs";
import "./styles.css";

const NAV = [
  { section: "Overview",   items: [
    { key: "dashboard", label: "Dashboard",    icon: "◈" },
  ]},
  { section: "Automation", items: [
    { key: "jobs",      label: "Job discovery", icon: "⌕" },
    { key: "resume",    label: "Resume editor", icon: "⊡" },
    { key: "outreach",  label: "Outreach",      icon: "✉" },
    { key: "tracker",   label: "Tracker",       icon: "≡" },
  ]},
  { section: "System",     items: [
    { key: "schedule",  label: "Schedule",      icon: "⏱" },
    { key: "logs",      label: "Logs",          icon: "⌘" },
  ]},
];

const PAGES = {
  dashboard: Dashboard,
  jobs:      JobDiscovery,
  resume:    ResumeEditor,
  outreach:  Outreach,
  tracker:   Tracker,
  schedule:  Schedule,
  logs:      Logs,
};

export default function App() {
  const [active, setActive] = useState("dashboard");
  const { running, lastRan, runNow } = useRunNow();

  const Page = PAGES[active];

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-logo">
          <span className="dot" />
          JobPilot
        </div>
        <div className="topbar-right">
          <div className="status-pill">
            <span className="pulse" />
            {lastRan ? `Last run ${lastRan}` : "Automation active"}
          </div>
          <button className="run-btn" onClick={runNow} disabled={running}>
            {running ? "Running..." : "▶ Run now"}
          </button>
        </div>
      </header>

      <nav className="sidebar">
        {NAV.map(({ section, items }) => (
          <div key={section}>
            <div className="nav-section">{section}</div>
            {items.map((item) => (
              <div
                key={item.key}
                className={`nav-item ${active === item.key ? "active" : ""}`}
                onClick={() => setActive(item.key)}
              >
                <span className="icon">{item.icon}</span>
                {item.label}
              </div>
            ))}
          </div>
        ))}
      </nav>

      <main className="main">
        <Page onNavigate={setActive} />
      </main>
    </div>
  );
}