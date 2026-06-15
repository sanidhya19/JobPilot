const LEVEL_CLASS = {
  ok:   "ok",
  info: "info",
  warn: "warn",
  err:  "err",
};

const LEVEL_LABEL = {
  ok:   "OK",
  info: "INFO",
  warn: "WARN",
  err:  "ERR",
};

export default function LogList({ logs = [] }) {
  if (logs.length === 0) return <p className="empty">No log entries match your filters.</p>;

  return (
    <div className="log-list scrollable">
      {logs.map((entry, i) => (
        <div className="log-entry" key={i}>
          <span className="log-time">{entry.time}</span>
          <span className="log-service">{entry.service}</span>
          <span className={`log-level ${LEVEL_CLASS[entry.level]}`}>
            [{LEVEL_LABEL[entry.level]}]
          </span>
          <span className="log-msg">{entry.message}</span>
        </div>
      ))}
    </div>
  );
}