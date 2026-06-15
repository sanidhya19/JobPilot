export default function TrackerStats({ applications = [] }) {
  const count = (status) => applications.filter((a) => a.status === status).length;

  const stats = [
    { label: "Applied",    value: count("applied"),   color: "accent"  },
    { label: "Outreach",   value: count("outreach"),  color: "purple"  },
    { label: "Interviews", value: count("interview"), color: "amber"   },
    { label: "Offers",     value: count("offer"),     color: "green"   },
    { label: "Rejected",   value: count("rejected"),  color: "red"     },
  ];

  return (
    <div className="stats-row">
      {stats.map((s) => (
        <div className={`stat-card color-${s.color}`} key={s.label}>
          <div className="stat-label">{s.label}</div>
          <div className="stat-value">{s.value}</div>
        </div>
      ))}
    </div>
  );
}