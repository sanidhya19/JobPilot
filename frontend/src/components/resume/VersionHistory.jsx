import { useResumeStore } from "../../store";

export default function VersionHistory({ versions = [], activeVersion, onLoad }) {
  const { loadVersion } = useResumeStore();

  const handleLoad = async (v) => {
    await loadVersion(v.id);
    onLoad?.(v);
  };

  return (
    <div className="resume-versions-section">
      <div className="resume-sec-header">
        <span className="resume-sec-title">Version history</span>
      </div>
      <div className="resume-versions-list">
        {versions.length === 0 && <p className="empty" style={{padding:"10px 12px"}}>No versions yet.</p>}
        {versions.map((v) => (
          <div
            key={v.id}
            className={`resume-version-item ${activeVersion?.id === v.id ? "active" : ""}`}
          >
            <div className={`version-dot ${v.isBase ? "base" : "custom"}`} />
            <div className="version-info">
              <div className="vname">{v.name}</div>
              <div className="vmeta">
                {v.jobTitle ? `Tailored for ${v.jobTitle}` : "Base resume"} · {v.savedAt}
              </div>
            </div>
            {activeVersion?.id === v.id ? (
              <span className="version-loaded">loaded</span>
            ) : (
              <button className="version-load-btn" onClick={() => handleLoad(v)}>load</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}