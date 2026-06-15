import { useState } from "react";
import { useOutreachStore } from "../../store";

export default function OutreachCompose({ jobId, recruiter, onClose }) {
  const { generateDraft, loading } = useOutreachStore();
  const [channel, setChannel] = useState("linkedin");

  const handleGenerate = async () => {
    await generateDraft({ jobId, recruiterId: recruiter.id, channel });
    onClose?.();
  };

  return (
    <div className="compose-modal">
      <h3 className="compose-title">Generate outreach</h3>
      <p className="compose-meta">
        To: {recruiter.name} · {recruiter.role} at {recruiter.company}
      </p>
      <div className="compose-channel">
        <label className="filter-label">Channel</label>
        <div className="channel-options">
          {["linkedin", "email"].map((c) => (
            <button
              key={c}
              className={`channel-btn ${channel === c ? "active" : ""}`}
              onClick={() => setChannel(c)}
            >
              {c === "linkedin" ? "LinkedIn DM" : "Email"}
            </button>
          ))}
        </div>
      </div>
      <div className="compose-actions">
        <button className="btn-primary" onClick={handleGenerate} disabled={loading}>
          {loading ? "Generating..." : "Generate draft"}
        </button>
        <button className="btn-ghost" onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}