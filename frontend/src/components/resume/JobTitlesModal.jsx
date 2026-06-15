import { useState } from "react";
import { savePreferences } from "../../lib/api";

export default function JobTitlesModal({ onClose }) {
  const [titles, setTitles] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!titles.trim()) return;
    setSaving(true);
    try {
      await savePreferences({ jobTitles: titles });
      onClose?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2 className="modal-title">What roles are you looking for?</h2>
        <p className="modal-sub">
          Enter job titles separated by commas. The scanner will search for these every day.
        </p>
        <input
          type="text"
          className="filter-input modal-input"
          placeholder="e.g. Software Engineer, Backend Developer, Python Engineer"
          value={titles}
          onChange={(e) => setTitles(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSave()}
          autoFocus
        />
        <p className="modal-hint">Tip: be specific — "Junior Python Developer" works better than just "Developer"</p>
        <div className="modal-actions">
          <button className="btn-primary" onClick={handleSave} disabled={saving || !titles.trim()}>
            {saving ? "Saving..." : "Save Roles"}
          </button>
          <button className="btn-ghost" onClick={onClose}>Skip for now</button>
        </div>
      </div>
    </div>
  );
}