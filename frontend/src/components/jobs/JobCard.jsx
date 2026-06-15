const STATUS_CLASS = {
  new:      "tag-new",
  applied:  "tag-applied",
  outreach: "tag-outreach",
  review:   "tag-review",
};

export default function JobCard({ job, onClick }) {
  return (
    <div className="job-card" onClick={onClick}>
      <div className="job-card-header">
        <div className="job-logo">{job.logo ?? "🏢"}</div>
        <div className={`status-tag ${STATUS_CLASS[job.status] ?? "tag-new"}`}>
          {job.status}
        </div>
      </div>
      <div className="job-card-body">
        <div className="job-title">{job.title}</div>
        <div className="job-company">{job.company}</div>
        <div className="job-company">{job.location}</div>
      </div>
      <div className="job-card-footer">
        <span className="job-card-source">{job.source}</span>
        <span className={`job-match ${job.matchScore >= 85 ? "match-high" : "match-mid"}`}>
          {job.matchScore}% match
        </span>
      </div>
    </div>
  );
}