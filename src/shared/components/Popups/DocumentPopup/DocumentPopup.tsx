import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import "./DocumentPopup.css";

import Overlay from "../../Overlay/Overlay.tsx";
import {
  CloseCircle,
  Delete,
  Pencil,
  PROFILE,
} from "../../../utilities/assets/shared.assets.ts";
import { STRINGS } from "../../../../core/utilities/constants/strings.tsx";
import { documentData } from "../../../../pages/NotesDocument/utilities/model/notes-document.model.ts";
import moment from "moment";
import { getInitials, getNameColor } from "../../../../core/utilities/constants/core.constant.ts";
import { useSearchParams } from "react-router-dom";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";

type DocuementPopupProps = {
  isActive: boolean;
  onCancel: () => void;
  topOffset?: number;
  data: any;
  onEditDocument?: (rowData: documentData) => void;
  onDeleteDocument?: (rowData: documentData) => void;
  setShowDocumentPopup: (data: any) => void
  setActiveTab: any
};

const DocumentPopup: React.FC<DocuementPopupProps> = ({
  isActive,
  onCancel,
  topOffset = 0,
  data,
  onEditDocument,
  onDeleteDocument,
  setShowDocumentPopup,
  setActiveTab
}) => {

  const [queryParams] = useSearchParams()
  const documentId = queryParams.get('documentId');
  const resourceId = queryParams.get('resourceId');
  const resourceType = queryParams.get('resourceType');

  const [singleDocumentData, setSingleDocumentData] = useState<any>(null)


  useEffect(() => {
    if (documentId && resourceId && resourceType) {
      const loadDocumentFromUrl = async () => {
        const payload = {
          documentId: documentId,
          resourceId,
          resourceType,
        };

        try {
          const resp = await axiosInstance.post(
            endpoints.document.getSingleDocument,
            payload
          );
          const document = resp.data?.rdata;

          if (document) {
            setSingleDocumentData(document);
            setShowDocumentPopup(true);
            setActiveTab("Document");
          }
        } catch (e) {
          console.error("Failed to load note from URL", e);
        }
      };

      loadDocumentFromUrl();
    }
    // If any of the three params disappear → close popup
    else {
      setShowDocumentPopup(false);
      setSingleDocumentData(null);
    }
  }, [documentId, resourceId, resourceType, setSingleDocumentData, setShowDocumentPopup]);

  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={onCancel} topOffset={topOffset}>
      {singleDocumentData !== null && <div className="customer-note-container" onClick={(e) => e.stopPropagation()}>
        <div className="customer-note-ellipsis" onClick={onCancel} />
        <div className="empty-layer"></div>

        <div className="custom-note-popup-header">
          <h2>Document details</h2>
          <button className="close-btn" onClick={onCancel}>
            <img src={CloseCircle} alt="Close" />
          </button>
        </div>

        {/* Document Info */}
        <div className="doc-info">
          <div className="doc-row">
            <span className="doc-label">Document Name:</span>
            <span className="doc-value">{singleDocumentData?.documentName || "—"}</span>
          </div>
          <div className="doc-row">
            <span className="doc-label">File Name:</span>
            <span className="doc-value">{singleDocumentData?.fileName || "—"}</span>
          </div>
        </div>

        {/* Document Description */}
        <p className="note-text">{singleDocumentData?.documentDescription}</p>

        {/* Footer */}
        <div className="note-footer">
          <div className="user-info">
            <div className="note-avatar" style={{ backgroundColor: getNameColor(singleDocumentData?.userName ?? ''), fontSize: '14px' }}>{getInitials(singleDocumentData?.userName ?? '')}</div>
            <div>
              <div className="name">{singleDocumentData?.userName}</div>
              <div className="timestamp-wrapper">
                <div className="timestamp">
                  {singleDocumentData?.createdAt &&
                    moment
                      .utc(singleDocumentData.createdAt)
                      .local()
                      .format("DD MMM YYYY | hh:mm A")}
                </div>
              </div>
            </div>
          </div>

          <div className="note-actions">
            <button onClick={() => {
              onCancel();
              onEditDocument?.(data || singleDocumentData)
            }}>
              <img src={Pencil} alt="edit" />
            </button>
            <button onClick={() => onDeleteDocument?.( data || singleDocumentData)}>
              <img src={Delete} alt="delete" />
            </button>
          </div>
        </div>

        <div className="customer-note-ellipsis footer" onClick={onCancel} />
      </div>
      }
    </Overlay>,
    document.body
  );
};

export default DocumentPopup;
