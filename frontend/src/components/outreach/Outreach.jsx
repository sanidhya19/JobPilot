import { useEffect, useState } from "react";
import { useOutreachStore } from "../../store";
import OutreachItem from "./OutreachItem";
import OutreachDetail from "./OutreachDetail";

export default function Outreach() {
  const { drafts, fetchDrafts, loading } = useOutreachStore();
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchDrafts();
  }, []);

  const filtered = drafts.filter((d) => filter === "all" || d.status === filter);

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Outreach</h1>
        <span className="page-sub">
          {drafts.filter((d) => d.status === "pending").length} pending approval
        </span>
      </div>
      <div className="tab-bar">
        {["all", "pending", "sent", "replied"].map((t) => (
          <button
            key={t}
            className={`tab-btn ${filter === t ? "active" : ""}`}
            onClick={() => setFilter(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
            {t === "pending" && drafts.filter((d) => d.status === "pending").length > 0 && (
              <span className="tab-badge">
                {drafts.filter((d) => d.status === "pending").length}
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="split-view">
        <div className="outreach-list">
          {loading && <p className="empty">Loading drafts...</p>}
          {!loading && filtered.map((item) => (
            <OutreachItem
              key={item.id}
              item={item}
              active={selected?.id === item.id}
              onClick={() => setSelected(item)}
            />
          ))}
          {!loading && filtered.length === 0 && (
            <p className="empty">Nothing here.</p>
          )}
        </div>
        <div className="outreach-detail-pane">
          {selected
            ? <OutreachDetail item={selected} onClose={() => setSelected(null)} />
            : <p className="empty">Select a draft to review.</p>
          }
        </div>
      </div>
    </div>
  );
}