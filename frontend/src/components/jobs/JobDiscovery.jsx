import { useEffect, useState } from "react";
import { useJobStore } from "../../store";
import JobCard from "./JobCard";
import JobFilters from "./JobFilters";
import JobDetail from "./JobDetail";

export default function JobDiscovery() {
  const { jobs, fetchJobs, loading } = useJobStore();
  const [selected, setSelected] = useState(null);
  const [filters, setFilters] = useState({ minMatch: 0, status: "all", source: "all" });

  useEffect(() => {
    fetchJobs();
  }, []);

  const filtered = jobs.filter((j) => {
    if (j.matchScore < filters.minMatch) return false;
    if (filters.status !== "all" && j.status !== filters.status) return false;
    if (filters.source !== "all" && j.source !== filters.source) return false;
    return true;
  });

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Job discovery</h1>
        <span className="page-sub">{filtered.length} roles matched</span>
      </div>
      <JobFilters filters={filters} onChange={setFilters} />
      {selected ? (
        <div className="job-detail-fullview">
          <button className="btn-ghost small" onClick={() => setSelected(null)}>← Back to jobs</button>
          <JobDetail job={selected} />
        </div>
      ) : (
        <div className="job-grid">
          {loading && <p className="empty">Scanning...</p>}
          {!loading && filtered.map((job) => (
            <JobCard key={job.id} job={job} onClick={() => setSelected(job)} />
          ))}
          {!loading && filtered.length === 0 && (
            <p className="empty">No jobs match your filters.</p>
          )}
        </div>
      )}
    </div>
  );
}