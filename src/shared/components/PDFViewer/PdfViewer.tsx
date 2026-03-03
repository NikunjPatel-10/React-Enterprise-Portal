import React from "react";
import "./PdfViewer.css";

interface PdfViewerProps {
  fileUrl: string; // full URL or local file path
}

const PdfViewer: React.FC<PdfViewerProps> = ({ fileUrl }) => {
  if (!fileUrl) return null;
const urlWithParams = fileUrl.includes('#')
    ? fileUrl + '&navpanes=0&toolbar=0'
    : fileUrl + '#navpanes=0&toolbar=0';

  return (
    <div className="pdf-viewer-container">
      <iframe
        src={urlWithParams}
        className="pdf-viewer-frame"
        title="PDF Viewer"
      ></iframe>
    </div>
  );
};

export default PdfViewer;
