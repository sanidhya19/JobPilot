export default function RecentActivity({ activity = [] }) {
  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-title">Recent activity</span>
      </div>
      <div className="log-list">
        {activity.map((entry, i) => (
          <div className="log-entry" key={i}>
            <span className="log-time">{entry.time}</span>
            <span className={`log-level ${entry.level}`}>[{entry.level.toUpperCase()}]</span>
            <span className="log-service">{entry.service}</span>
            <span className="log-msg">{entry.message}</span>
          </div>
        ))}
        {activity.length === 0 && (
          <p className="empty">No activity yet.</p>
        )}
      </div>
    </div>
  );
}