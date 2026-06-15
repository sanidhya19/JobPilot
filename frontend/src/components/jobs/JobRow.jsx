const STATUS_CLASS = {
  new:      "tag-new",
  applied:  "tag-applied",
  outreach: "tag-outreach",
  review:   "tag-review",
};

export default function JobRow({ job, active, onClick, compact }) {
  return (
    <div
      className={`job-row ${active ? "active" : ""} ${compact ? "compact" : ""}`}
      onClick={onClick}
    >
      <div className="job-logo">{job.logo ?? "🏢"}</div>
      <div className="job-info">
        <div className="job-title">{job.title}</div>
        <div className="job-company">
          {job.company} · {job.location}
          {job.source ? ` · via ${job.source}` : ""}
        </div>
      </div>
      <div className={`job-match ${job.matchScore >= 85 ? "match-high" : "match-mid"}`}>
        {job.matchScore}%
      </div>
      <div className={`status-tag ${STATUS_CLASS[job.status] ?? "tag-new"}`}>
        {job.status}
      </div>
    </div>
  );
}