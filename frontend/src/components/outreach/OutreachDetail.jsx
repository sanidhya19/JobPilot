import { useState } from "react";
import { useOutreachStore } from "../../store";

export default function OutreachDetail({ item, onClose }) {
  const { editDraft, discardDraft, approveDraft } = useOutreachStore();
  const [body, setBody] = useState(item.body);
  const [editing, setEditing] = useState(false);

  const handleSaveEdit = () => {
    editDraft(item.id, body);
    setEditing(false);
  };

  return (
    <div className="outreach-detail">
      <div className="outreach-detail-header">
        <div className="avatar large">👤</div>
        <div>
          <h2 className="outreach-detail-name">{item.name}</h2>
          <p className="outreach-detail-meta">{item.role} · {item.company}</p>
          <p className="outreach-detail-meta muted">via {item.channel} · {item.time}</p>
          {item.profileUrl && (
            <a href={item.profileUrl} target="_blank" rel="noreferrer" className="outreach-profile-link">
              View LinkedIn profile ↗
            </a>
          )}
        </div>
      </div>

      <div className="outreach-detail-section">
        <h3>Draft message</h3>
        {editing ? (
          <textarea
            className="outreach-textarea"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={10}
          />
        ) : (
          <p className="outreach-body">{body}</p>
        )}
      </div>

      <div className="outreach-detail-actions">
        {item.status === "pending" && !editing && (
          <>
            <button className="btn-primary" onClick={() => approveDraft(item.id)}>
              Mark as sent
            </button>
            <button className="btn-secondary" onClick={() => setEditing(true)}>Edit message</button>
            <button className="btn-danger" onClick={() => { discardDraft(item.id); onClose(); }}>
              Discard
            </button>
          </>
        )}
        {editing && (
          <>
            <button className="btn-primary" onClick={handleSaveEdit}>Save</button>
            <button className="btn-ghost" onClick={() => { setBody(item.body); setEditing(false); }}>
              Cancel
            </button>
          </>
        )}
        {item.status === "sent" && (
          <span className="status-tag tag-applied">✓ Sent · {item.sentAt}</span>
        )}
        {item.status === "replied" && (
          <span className="status-tag tag-green">✓ Replied</span>
        )}
      </div>
    </div>
  );
}