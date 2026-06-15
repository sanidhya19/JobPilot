const STATUSES = ["all", "applied", "outreach", "interview", "offer", "rejected"];

export default function TrackerFilters({ filters, onChange }) {
  const set = (key, val) => onChange({ ...filters, [key]: val });

  return (
    <div className="filters-bar">
      <div className="filter-group">
        <label className="filter-label">Search</label>
        <input
          type="text"
          className="filter-input"
          placeholder="Role or company..."
          value={filters.search}
          onChange={(e) => set("search", e.target.value)}
        />
      </div>
      <div className="filter-group">
        <label className="filter-label">Status</label>
        <select
          className="filter-select"
          value={filters.status}
          onChange={(e) => set("status", e.target.value)}
        >
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
    </div>
  );
}