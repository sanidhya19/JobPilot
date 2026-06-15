import JobRow from "../jobs/JobRow";

export default function TopMatches({ matches = [], onNavigate }) {
  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-title">
          Top matches today
          <span className="badge badge-green">{matches.length} new</span>
        </span>
        <span className="panel-action" onClick={() => onNavigate?.("jobs")}>See all →</span>
      </div>
      {matches.slice(0, 5).map((job) => (
        <JobRow key={job.id} job={job} />
      ))}
      {matches.length === 0 && (
        <p className="empty">No matches yet — run a scan to get started.</p>
      )}
    </div>
  );
}