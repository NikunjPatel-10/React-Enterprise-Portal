// src/shared/components/Preview/FilePreview.tsx

import React, { useEffect, useState } from "react";
import "./FilePreview.css"; // Create this for custom styles if needed
import { Eye, Download } from "../../../../shared/utilities/assets/shared.assets";
import { base64ToFile } from "../../../../shared/utilities/functions/base64ToFile";
import { getProfileImageFile } from "../../../Customer-Form/utilities/services/customer-form.service";

interface FilePreviewProps {
    value: string;
}

const FilePreview: React.FC<FilePreviewProps> = ({ value  }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("")

  useEffect(() => {
    const fetchFile = async () => {
      if (!value) return;

      try {
        const response = await getProfileImageFile(value);
        const res = response.data;

        if (res.rcode === 200) {
          const ext = res.rdata.fileName.split(".").pop()?.toLowerCase();
          const type = ext === "pdf" ? "application/pdf" : "image/jpeg";
 setFileName(res.rdata.fileName)
          const file = base64ToFile(res.rdata.fileBase64, res.rdata.fileName, type);
          const url = URL.createObjectURL(file);

          setPreviewUrl(url);
          setMimeType(type);
        }
      } catch (error) {
        console.error("Error fetching file:", error);
      }
    };

    fetchFile();
  }, [value]);

  if (!previewUrl) return <div className="file-preview-placeholder">-</div>;

  return (
    <div className="file-preview-wrapper">
      <span className="suggestional-text" style={{ paddingRight: "10px" }}>
        {fileName || "You can view or download the document:"}
      </span>
      <div className="file-url-links">
        <a
          href={previewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="file-url-link"
          style={{ paddingRight: "10px" }}
        >
          <img src={Eye} alt="view" className="action-icon" />
        </a>
        <a href={previewUrl} download className="file-download-link">
          <img src={Download} alt="download" className="action-icon" />
        </a>
      </div>
    </div>
  );
};

export default FilePreview;
