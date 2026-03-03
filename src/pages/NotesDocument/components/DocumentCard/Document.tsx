import React, { useState, useEffect } from "react";
import "./Document.css";
import SelectPopover from "../../../../shared/components/Popover/SelectPopover";
import {
  PDF,
  JPEG,
  PNG,
  Excel,
  PROFILE,
  MenuTable,
  Eye,
  Pencil,
  Delete,
  ArrowExport,
  Download,
} from "../../../../shared/utilities/assets/shared.assets";
import {
  notesData,
  documentData,
} from "../../utilities/model/notes-document.model";
import moment from "moment";
import { base64ToFile } from "../../../../shared/utilities/functions/base64ToFile";
import { getProfileImageFile } from "../../../Customer-Form/utilities/services/customer-form.service";
import {getInitials, getNameColor} from "../../../../core/utilities/constants/core.constant.ts";
import TableActionsPopoverMenu from "../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";

// File icon utility function
const getFileIcon = (filename: string) => {
  const ext = filename.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "pdf":
      return PDF;
    case "jpg":
    case "jpeg":
      return JPEG;
    case "png":
      return PNG;
    case "xls":
    case "xlsx":
      return Excel;
    default:
      return PDF;
  }
};

interface DocumentNoteCardProps {
  data: documentData;
  onDeleteDocument?: (rowData: documentData) => void;
  onEditDocument?: (rowData: documentData) => void;
  onViewDocument?: (rowData: documentData) => void;
}

const DocumentNoteCard: React.FC<DocumentNoteCardProps> = ({
  data,
  onDeleteDocument,
  onEditDocument,
  onViewDocument,
}) => {
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [popoverOpen, setPopoverOpen] = useState<boolean>(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileIcon = getFileIcon(data?.fileName);

  useEffect(() => {
    const getMimeTypeFromExtension = (filename: string): string => {
      const ext = filename.split(".").pop()?.toLowerCase();
      switch (ext) {
        case "pdf":
          return "application/pdf";
        case "png":
          return "image/png";
        case "jpg":
        case "jpeg":
          return "image/jpeg";
        case "xlsx":
          return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        case "xls":
          return "application/vnd.ms-excel";
        default:
          return "application/octet-stream";
      }
    };

    const fetchFile = async () => {
      if (data?.fileMastId) {
        try {
          const response = await getProfileImageFile(data.fileMastId);
          const res = response.data;
          if (
            res.rcode === 200 &&
            res?.rdata?.fileBase64 &&
            res?.rdata?.fileName
          ) {
            const mimeType = getMimeTypeFromExtension(res.rdata.fileName);
            const fetchedFile = base64ToFile(
              res.rdata.fileBase64,
              res.rdata.fileName,
              mimeType
            );
            const objectUrl = URL.createObjectURL(fetchedFile);
            setPreviewUrl(objectUrl);
          }
        } catch (error) {
          console.error("Error fetching file:", error);
        }
      }
    };

    fetchFile();
    return () => {
      // Revoke object URL on unmount
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [data]);

  const isActive = isHovered || popoverOpen;


  return (
    <div
      className={`document-note-card ${isActive ? "hovered" : ""}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setTimeout(() => {
          if (!popoverOpen) {
            setIsHovered(false);
          }
        }, 100);
      }}
    >
      <div className="doc-header">
        <h3 className="doc-title">{data.documentName}</h3>
      <TableActionsPopoverMenu
          position="left"
          onOpenChange={(open: boolean) => {
            setPopoverOpen(open);
            setIsHovered(open);
          }}
          trigger={
            <button type="button" className="menu-button">
              <img src={MenuTable} alt="More" className="table-menu-icon" />
            </button>
          }
        >
          <div
            onClick={() => {
              setPopoverOpen(false);
              onViewDocument?.(data);
            }}
            className="popover-menu-item"
          >
            <img src={Eye} alt="View" className="table-menu-icon" /> View Document
          </div>

          <div
            onClick={() => {
              setPopoverOpen(false);
              onEditDocument?.(data);
            }}
            className="popover-menu-item"
          >
            <img src={Pencil} alt="Edit" className="table-menu-icon" /> Edit Details
          </div>

          <div
            onClick={() => {
              setPopoverOpen(false);
              onDeleteDocument?.(data);
            }}
            className="popover-menu-item"
          >
            <img src={Delete} alt="Delete" className="table-menu-icon" /> Delete Document
          </div>
        </TableActionsPopoverMenu>
      </div>

      <div className="file-card">
        <div className="file-type">
          <img src={fileIcon} alt={data.fileName} />
        </div>

        <div className="file-info">
          <div className="file-name">
            {data.fileName}
            <span
              onClick={() => {
                if (previewUrl) {
                  window.open(previewUrl, "_blank");
                }
              }}
            >
              {" "}
              <img src={ArrowExport} alt="Open file" />
            </span>
          </div>
        </div>

        {previewUrl && (
          <a
            href={previewUrl}
            download={data.fileName}
            target="_blank"
            rel="noopener noreferrer"
            className="download-button"
          >
            <img src={Download} alt="Download" />
          </a>
        )}
      </div>
      <div className="document-description">
        {data.documentDescription?.slice(0, 50)}{data.documentDescription?.length > 50 && "..."}
      </div>
      <div className="doc-footer">
        <div className="user-info">
          <div className="avatar" style={{ backgroundColor: getNameColor(data.userName ?? '') , fontSize: '14px'}}>{getInitials(data.userName ?? '')}</div>
          <span className="user-name">{data.userName}</span>
        </div>
        <div className="timestamp-documents">
          <div className="date-documents">
            {moment.utc(data.timeStamp).local().format("DD MMM YYYY")}
          </div>
          <div className="time-documents">
            {moment.utc(data.timeStamp).local().format("hh:mm A")}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentNoteCard;