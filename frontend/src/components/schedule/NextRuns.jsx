import { useEffect } from "react";
import { useScheduleStore } from "../../store";

export default function NextRuns() {
  const { nextRuns, fetchNextRuns } = useScheduleStore();

  useEffect(() => {
    fetchNextRuns();
  }, []);

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-title">Upcoming runs</span>
      </div>
      {(nextRuns ?? []).length === 0 && (
        <p className="empty">No scheduled runs.</p>
      )}
      {(nextRuns ?? []).map((r, i) => (
        <div className="schedule-row" key={i}>
          <div>
            <div className="schedule-label">{r.name}</div>
            <div className="schedule-sub">{r.description}</div>
          </div>
          <div className="schedule-time">{r.nextRun}</div>
        </div>
      ))}
    </div>
  );
}