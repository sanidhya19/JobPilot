import { useEffect } from "react";
import { useDashboardStore } from "../../store";
import StatsRow from "./StatsRow";
import TopMatches from "./TopMatches";
import PendingOutreach from "./PendingOutreach";
import RecentActivity from "./RecentActivity";

export default function Dashboard({ onNavigate }) {
  const { stats, matches, outreach, activity, fetchDashboard } = useDashboardStore();

  useEffect(() => {
    fetchDashboard();
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <span className="page-sub">Last run: {stats.lastRun ?? "—"}</span>
      </div>
      <StatsRow stats={stats} />
      <div className="two-col">
        <TopMatches matches={matches} onNavigate={onNavigate} />
        <PendingOutreach outreach={outreach} onNavigate={onNavigate} />
      </div>
      <RecentActivity activity={activity} />
    </div>
  );
}