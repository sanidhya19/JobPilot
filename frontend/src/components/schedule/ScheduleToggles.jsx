import { useScheduleStore } from "../../store";

const AUTOMATIONS = [
  { key: "jobScan", label: "Job scan", sub: "Scan all configured job boards" },
  { key: "resumeCustomise", label: "Resume customisation", sub: "Tailors resume per matched role" },
  { key: "autoApply", label: "Auto-apply (≥85% match)", sub: "Submits application automatically" },
  { key: "outreachDraft", label: "Outreach drafting", sub: "Generates messages for recruiters" },
  { key: "sheetsSync", label: "Google Sheets sync", sub: "Keeps tracker spreadsheet up to date" },
];

export default function ScheduleToggles({ config }) {
  const { toggleAutomation } = useScheduleStore();

  return (
    <div className="panel" style={{ marginBottom: "16px" }}>
      <div className="panel-header">
        <span className="panel-title">Automations</span>
      </div>
      {AUTOMATIONS.map((a) => (
        <div className="schedule-row" key={a.key}>
          <div>
            <div className="schedule-label">{a.label}</div>
            <div className="schedule-sub">{a.sub}</div>
          </div>
          <div
            className={`toggle ${config?.[a.key]?.enabled ? "on" : ""}`}
            onClick={() => toggleAutomation(a.key)}
          />
        </div>
      ))}
    </div>
  );
}