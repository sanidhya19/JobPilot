export default function StatsRow({ stats }) {
  const cards = [
    { label: "Jobs found today",  value: stats.jobsToday    ?? 0, sub: `↑ ${stats.jobsDelta ?? 0} vs yesterday`, up: true },
    { label: "Applied this week", value: stats.applied      ?? 0, sub: `${stats.awaitingSend ?? 0} awaiting send` },
    { label: "Outreach sent",     value: stats.outreachSent ?? 0, sub: `${stats.replies ?? 0} replies`, up: true },
    { label: "Interviews",        value: stats.interviews   ?? 0, sub: stats.nextInterview ?? "None scheduled" },
  ];

  return (
    <div className="stats-row">
      {cards.map((c) => (
        <div className="stat-card" key={c.label}>
          <div className="stat-label">{c.label}</div>
          <div className="stat-value">{c.value}</div>
          <div className={`stat-sub ${c.up ? "up" : ""}`}>{c.sub}</div>
        </div>
      ))}
    </div>
  );
}