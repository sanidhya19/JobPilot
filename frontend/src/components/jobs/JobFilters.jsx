const STATUSES = ["all", "new", "applied", "outreach", "review"];
const SOURCES  = ["all", "LinkedIn", "Indeed", "Greenhouse", "Lever", "Ashby"];

export default function JobFilters({ filters, onChange }) {
  const set = (key, val) => onChange({ ...filters, [key]: val });

  return (
    <div className="filters-bar">
      <div className="filter-group">
        <label className="filter-label">Min match</label>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={filters.minMatch}
          onChange={(e) => set("minMatch", Number(e.target.value))}
          className="filter-range"
        />
        <span className="filter-value">{filters.minMatch}%</span>
      </div>
      <div className="filter-group">
        <label className="filter-label">Status</label>
        <select
          value={filters.status}
          onChange={(e) => set("status", e.target.value)}
          className="filter-select"
        >
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="filter-group">
        <label className="filter-label">Source</label>
        <select
          value={filters.source}
          onChange={(e) => set("source", e.target.value)}
          className="filter-select"
        >
          {SOURCES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
    </div>
  );
}