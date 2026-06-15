import OutreachItem from "../outreach/OutreachItem";

export default function PendingOutreach({ outreach = [], onNavigate }) {
  const pending = outreach.filter((o) => o.status === "pending");

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-title">
          Pending outreach
          <span className="badge badge-amber">{pending.length} queued</span>
        </span>
        <span className="panel-action" onClick={() => onNavigate?.("outreach")}>Review →</span>
      </div>
      {pending.slice(0, 4).map((item) => (
        <OutreachItem key={item.id} item={item} compact />
      ))}
      {pending.length === 0 && (
        <p className="empty">No pending outreach.</p>
      )}
    </div>
  );
}