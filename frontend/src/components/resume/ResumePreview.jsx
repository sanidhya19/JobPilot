import { useResumeStore } from "../../store";

export default function ResumePreview() {
  const { pdfUrl, compiling } = useResumeStore();

  return (
    <div className="resume-preview-section">
      <div className="resume-sec-header">
        <span className="resume-sec-title">PDF preview</span>
        {pdfUrl && (
          <a href={pdfUrl} download="resume.pdf" className="resume-sec-action">Download ↓</a>
        )}
      </div>
      <div className="resume-preview-frame">
        {compiling && <div className="resume-placeholder">Compiling...</div>}
        {!compiling && pdfUrl && (
          <iframe src={pdfUrl} title="Resume preview" className="resume-pdf-iframe" />
        )}
        {!compiling && !pdfUrl && (
          <div className="resume-placeholder">Hit "Compile PDF" to see preview</div>
        )}
      </div>
    </div>
  );
}