export default function LogStats({ logs = [] }) {
  const count = (level) => logs.filter((l) => l.level === level).length;

  const stats = [
    { label: "Total",    value: logs.length,   color: ""       },
    { label: "OK",       value: count("ok"),   color: "green"  },
    { label: "Info",     value: count("info"), color: "accent" },
    { label: "Warnings", value: count("warn"), color: "amber"  },
    { label: "Errors",   value: count("err"),  color: "red"    },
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