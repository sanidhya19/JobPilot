import { useEffect, useState } from "react";
import { useResumeStore } from "../../store";
import LatexEditor from "./LatexEditor";
import ResumePreview from "./ResumePreview";
import VersionHistory from "./VersionHistory";
import JobTitlesModal from "./JobTitlesModal";
import { getPreferences } from "../../lib/api";

export default function ResumeEditor() {
  const { source, versions, fetchResume, saveResume, compileResume, compiling } = useResumeStore();
  const [code, setCode] = useState("");
  const [dirty, setDirty] = useState(false);
  const [activeVersion, setActiveVersion] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchResume();
  }, []);

  useEffect(() => {
    setCode(source);
    setDirty(false);
    if (versions.length > 0) {
      setActiveVersion(versions.find((v) => v.isBase) ?? versions[0]);
    }
  }, [source, versions]);

  const handleChange = (val) => {
    setCode(val);
    setDirty(true);
  };

  const handleSave = async () => {
    await saveResume(code);
    setDirty(false);
    const prefs = await getPreferences();
    if (!prefs.jobTitles) {
      setShowModal(true);
    }
  };

  const handleLoadVersion = (version) => {
    setActiveVersion(version);
    setDirty(false);
  };

  return (
    <div className="page resume-editor-page">
      {showModal && <JobTitlesModal onClose={() => setShowModal(false)} />}
      <div className="resume-editor-wrap">
        <div className="resume-ebar">
          <div className="resume-ebar-left">
            <span className="editor-filename">resume.tex</span>
            {activeVersion && (
              <span className="active-version-badge">
                {activeVersion.isBase ? "base resume" : activeVersion.name}
              </span>
            )}
            {dirty && <span className="unsaved-indicator">● unsaved changes</span>}
          </div>
          <div className="resume-ebar-right">
            <button className="btn-secondary" onClick={handleSave} disabled={!dirty}>Save</button>
            <button className="btn-primary" onClick={() => compileResume(code)} disabled={compiling}>
              {compiling ? "Compiling..." : "Compile PDF"}
            </button>
          </div>
        </div>

        <div className="resume-editor-body">
          <div className="resume-editor-pane">
            <LatexEditor value={code} onChange={handleChange} />
          </div>
          <div className="resume-sidebar-pane">
            <ResumePreview />
            <VersionHistory
              versions={versions}
              activeVersion={activeVersion}
              onLoad={handleLoadVersion}
            />
          </div>
        </div>
      </div>
    </div>
  );
}