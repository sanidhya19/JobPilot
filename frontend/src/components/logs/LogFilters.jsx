const LEVELS   = ["all", "ok", "info", "warn", "err"];
const SERVICES = ["all", "job_scanner", "matcher", "resume_customizer", "outreach", "sheets_sync", "scheduler"];

export default function LogFilters({ filters, onChange }) {
  const set = (key, val) => onChange({ ...filters, [key]: val });

  return (
    <div className="filters-bar">
      <div className="filter-group">
        <label className="filter-label">Search</label>
        <input
          type="text"
          className="filter-input"
          placeholder="Search logs..."
          value={filters.search}
          onChange={(e) => set("search", e.target.value)}
        />
      </div>
      <div className="filter-group">
        <label className="filter-label">Level</label>
        <select
          className="filter-select"
          value={filters.level}
          onChange={(e) => set("level", e.target.value)}
        >
          {LEVELS.map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>
      <div className="filter-group">
        <label className="filter-label">Service</label>
        <select
          className="filter-select"
          value={filters.service}
          onChange={(e) => set("service", e.target.value)}
        >
          {SERVICES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
    </div>
  );
}