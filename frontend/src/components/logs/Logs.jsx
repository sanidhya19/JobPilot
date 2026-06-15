import { useEffect, useState } from "react";
import { useLogsStore } from "../../store";
import LogList from "./LogList";
import LogFilters from "./LogFilters";
import LogStats from "./LogStats";

export default function Logs() {
  const { logs, fetchLogs, loading } = useLogsStore();
  const [filters, setFilters] = useState({ level: "all", service: "all", search: "" });

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 10000);
    return () => clearInterval(interval);
  }, []);

  const filtered = logs.filter((l) => {
    if (filters.level !== "all" && l.level !== filters.level) return false;
    if (filters.service !== "all" && l.service !== filters.service) return false;
    if (filters.search && !l.message.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Logs</h1>
        <span className="page-sub">Auto-refreshes every 10s</span>
      </div>
      <LogStats logs={logs} />
      <LogFilters filters={filters} onChange={setFilters} />
      <div className="panel">
        {loading && <p className="empty">Loading logs...</p>}
        {!loading && <LogList logs={filtered} />}
      </div>
    </div>
  );
}