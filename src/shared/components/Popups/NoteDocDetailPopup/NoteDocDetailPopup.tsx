import React from "react";
import ReactDOM from "react-dom";
import "./NoteDocDetailPopup.css";
import Overlay from "../../../../shared/components/Overlay/Overlay";
import {
  CloseCircle,
  Delete,
  Pencil,
  PROFILE,
} from "../../../../shared/utilities/assets/shared.assets";
import moment from "moment";
import { documentData, notesData } from "../../../../pages/NotesDocument/utilities/model/notes-document.model";


type NoteDocPopupProps = {
  isActive: boolean;
  onCancel: () => void;
  topOffset?: number;
  title: string; // e.g. "Customer Note" or "Document Details"
  data: notesData | documentData; // Union type for note or document data
  onEdit?: (rowData: notesData | documentData) => void;
  onDelete?: (rowData: notesData | documentData) => void;
  showActions?: boolean;
};

const NoteDocPopup: React.FC<NoteDocPopupProps> = ({
  isActive,
  onCancel,
  topOffset = 0,
  title,
  data,
  onEdit,
  onDelete,
  showActions = true,
}) => {
  // Determine if the data is for a document to show additional fields
     const isDocument =  data && "documentName" in data;
 console.log("isActive", isActive)
  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={onCancel} topOffset={topOffset}>
      <div
        className="note-doc-popup-container"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="note-doc-popup-ellipsis" onClick={onCancel} />
        <div className="empty-layer"></div>

        <div className="note-doc-popup-header">
          <h2>{title}</h2>
          <button className="note-doc-popup-close" onClick={onCancel}>
            <img src={CloseCircle} alt="Close" />
          </button>
        </div>

        {/* Document-specific fields */}
        {isDocument && (
          <div className="doc-info">
            <div className="doc-row">
              <span className="doc-label">Document Name:</span>
              <span className="doc-value">{data?.documentName || "—"}</span>
            </div>
            <div className="doc-row">
              <span className="doc-label">File Name:</span>
              <span className="doc-value">{data?.fileName || "—"}</span>
            </div>
          </div>
        )}

        {/* Main text content */}
        <p className="note-doc-popup-text">
          {isDocument ? data?.documentDescription : data?.noteDetail}
        </p>

        <div className="note-doc-popup-footer">
          <div className="note-doc-popup-user-info">
            <img src={PROFILE} alt={data?.userName} className="note-avatar" />
            <div>
              <div className="note-doc-popup-user-name">{data?.userName}</div>
              <div className="note-doc-popup-timestamp-wrapper">
                <div className="note-doc-popup-user-timestamp">
                  <span className="timestamp-label">Created At:</span>{" "}
                  {data?.createdAt &&
                    moment.utc(data?.createdAt).local().format("DD/MM/YYYY | HH:mm")}
                </div>
                <div className="note-doc-popup-user-timestamp">
                  <span className="timestamp-label">Updated At:</span>{" "}
                  {data?.updatedAt &&
                    moment.utc(data?.updatedAt).local().format("DD/MM/YYYY | HH:mm")}
                </div>
              </div>
            </div>
          </div>

          {showActions && (
            <div className="note-doc-popup-actions">
              <button
                onClick={() => {
                  onCancel();
                  onEdit?.(data);
                }}
              >
                <img src={Pencil} alt="edit" />
              </button>
              <button
                onClick={() => {
                  onDelete?.(data);
                }}
              >
                <img src={Delete} alt="delete" />
              </button>
            </div>
          )}
        </div>

        <div className="note-doc-popup-ellipsis footer" onClick={onCancel} />
      </div>
    </Overlay>,
    document.body
  );
};

export default NoteDocPopup;