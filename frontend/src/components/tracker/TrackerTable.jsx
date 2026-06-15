import { useTrackerStore } from "../../store";

const STATUS_CLASS = {
  applied:   "tag-applied",
  outreach:  "tag-outreach",
  interview: "tag-review",
  offer:     "tag-green",
  rejected:  "tag-red",
};

export default function TrackerTable({ applications = [] }) {
  const { updateStatus } = useTrackerStore();

  if (applications.length === 0) return <p className="empty">No applications yet.</p>;

  return (
    <table className="tracker-table">
      <thead>
        <tr>
          <th>Role</th>
          <th>Company</th>
          <th>Date applied</th>
          <th>Resume ver.</th>
          <th>Outreach</th>
          <th>Status</th>
          <th>Notes</th>
        </tr>
      </thead>
      <tbody>
        {applications.map((a) => (
          <tr key={a.id}>
            <td>{a.role}</td>
            <td>{a.company}</td>
            <td>{a.dateApplied}</td>
            <td className="mono muted">{a.resumeVersion}</td>
            <td>
              <span className={`send-tag ${a.outreachSent ? "send-sent" : "send-pending"}`}>
                {a.outreachSent ? "Sent" : "Pending"}
              </span>
            </td>
            <td>
              <select
                className={`status-select ${STATUS_CLASS[a.status] ?? ""}`}
                value={a.status}
                onChange={(e) => updateStatus(a.id, e.target.value)}
              >
                {["applied", "outreach", "interview", "offer", "rejected"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </td>
            <td className="muted small">{a.notes ?? "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}