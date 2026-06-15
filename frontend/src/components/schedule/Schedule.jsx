import { useEffect } from "react";
import { useScheduleStore } from "../../store";
import ScheduleToggles from "./ScheduleToggles";
import ScheduleConfig from "./ScheduleConfig";
import NextRuns from "./NextRuns";

export default function Schedule() {
  const { config, fetchConfig, loading } = useScheduleStore();

  useEffect(() => {
    fetchConfig();
  }, []);

  if (loading) return <div className="page"><p className="empty">Loading schedule...</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Schedule</h1>
        <span className="page-sub">Configure when each automation runs</span>
      </div>
      <div className="two-col">
        <div>
          <ScheduleToggles config={config} />
          <ScheduleConfig config={config} />
        </div>
        <NextRuns />
      </div>
    </div>
  );
}