import { useEffect, useState } from "react";
import { useTrackerStore } from "../../store";
import TrackerTable from "./TrackerTable";
import TrackerFilters from "./TrackerFilters";
import TrackerStats from "./TrackerStats";

export default function Tracker() {
  const { applications, fetchApplications, loading } = useTrackerStore();
  const [filters, setFilters] = useState({ status: "all", search: "" });

  useEffect(() => {
    fetchApplications();
  }, []);

  const filtered = applications.filter((a) => {
    if (filters.status !== "all" && a.status !== filters.status) return false;
    if (filters.search && !`${a.role} ${a.company}`.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Application tracker</h1>
        <span className="page-sub">{applications.length} total applications</span>
      </div>
      <TrackerStats applications={applications} />
      <TrackerFilters filters={filters} onChange={setFilters} />
      <div className="panel">
        {loading && <p className="empty">Loading applications...</p>}
        {!loading && <TrackerTable applications={filtered} />}
      </div>
    </div>
  );
}