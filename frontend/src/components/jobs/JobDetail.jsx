import { useState } from "react";
import { useJobStore } from "../../store";
import { generateOutreachDraft } from "../../lib/api";

export default function JobDetail({ job }) {
  const { applyToJob, customiseResume } = useJobStore();
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);

  const handleGenerateOutreach = async () => {
    setGenerating(true);
    try {
      await generateOutreachDraft({ jobId: job.id, channel: "linkedin" });
      setGenerated(true);
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="job-detail">
      <div className="job-detail-header">
        <div className="job-logo large">{job.logo ?? "🏢"}</div>
        <div>
          <h2 className="job-detail-title">{job.title}</h2>
          <p className="job-detail-meta">{job.company} · {job.location}</p>
          <p className="job-detail-meta muted">via {job.source} · Posted {job.postedAt}</p>
        </div>
        <div className={`job-match large ${job.matchScore >= 85 ? "match-high" : "match-mid"}`}>
          {job.matchScore}%
        </div>
      </div>

      <div className="job-detail-actions">
        <a href={job.url} target="_blank" rel="noreferrer" className="btn-primary">
          Apply now ↗
        </a>
        {job.status !== "applied" ? (
          <button className="btn-secondary" onClick={() => applyToJob(job.id)}>
            Mark as applied
          </button>
        ) : (
          <span className="status-tag tag-applied">✓ Applied</span>
        )}
        <button className="btn-secondary" onClick={() => customiseResume(job.id)}>
          Customise resume
        </button>
        {!generated ? (
          <button className="btn-secondary" onClick={handleGenerateOutreach} disabled={generating}>
            {generating ? "Finding recruiters..." : "Generate outreach"}
          </button>
        ) : (
          <span className="status-tag tag-outreach">✓ Outreach generated</span>
        )}
      </div>

      {job.matchReasons?.length > 0 && (
        <div className="job-detail-section">
          <h3>Why it matches</h3>
          <ul className="match-reasons">
            {job.matchReasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      {job.description && (
        <div className="job-detail-section">
          <h3>Job description</h3>
          <div className="job-description">{job.description}</div>
        </div>
      )}
    </div>
  );
}