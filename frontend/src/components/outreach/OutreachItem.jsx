const STATUS_CLASS = {
  pending: "send-pending",
  sent:    "send-sent",
  replied: "send-replied",
};

export default function OutreachItem({ item, active, onClick, compact }) {
  return (
    <div
      className={`outreach-item ${active ? "active" : ""} ${compact ? "compact" : ""}`}
      onClick={onClick}
    >
      <div className="avatar">{item.avatar ?? "👤"}</div>
      <div className="outreach-info">
        <div className="outreach-name">{item.name}</div>
        <div className="outreach-sub">{item.role} · {item.company}</div>
        {!compact && (
          <div className="outreach-preview">{item.preview}</div>
        )}
        <span className={`send-tag ${STATUS_CLASS[item.status] ?? "send-pending"}`}>
          {item.status}
        </span>
      </div>
      <div className="outreach-time">{item.time}</div>
    </div>
  );
}