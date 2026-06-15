import { useState } from "react";
import { useScheduleStore } from "../../store";

export default function ScheduleConfig({ config }) {
  const { saveConfig } = useScheduleStore();
  const [scanTime, setScanTime] = useState(config?.jobScan?.time ?? "07:00");
  const [outreachTime, setOutreachTime] = useState(config?.outreachDraft?.time ?? "08:00");
  const [syncInterval, setSyncInterval] = useState(config?.sheetsSync?.intervalMin ?? 30);
  const [threshold, setThreshold] = useState(config?.autoApply?.threshold ?? 85);

  const handleSave = () => {
    saveConfig({ scanTime, outreachTime, syncInterval, threshold });
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-title">Timing</span>
        <span className="panel-action" onClick={handleSave}>Save</span>
      </div>
      <div className="config-row">
        <label className="filter-label">Daily scan time</label>
        <input
          type="time"
          className="filter-input"
          value={scanTime}
          onChange={(e) => setScanTime(e.target.value)}
        />
      </div>
      <div className="config-row">
        <label className="filter-label">Outreach draft time</label>
        <input
          type="time"
          className="filter-input"
          value={outreachTime}
          onChange={(e) => setOutreachTime(e.target.value)}
        />
      </div>
      <div className="config-row">
        <label className="filter-label">Sheets sync interval (min)</label>
        <input
          type="number"
          className="filter-input"
          min={5}
          max={120}
          value={syncInterval}
          onChange={(e) => setSyncInterval(Number(e.target.value))}
        />
      </div>
      <div className="config-row">
        <label className="filter-label">Auto-apply match threshold (%)</label>
        <input
          type="number"
          className="filter-input"
          min={50}
          max={100}
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
        />
      </div>
    </div>
  );
}