import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import "./NotePopup.css"; 

import Overlay from "../../Overlay/Overlay";
import {
  CloseCircle,
  Delete,
  Pencil,
} from "../../../utilities/assets/shared.assets";
import moment from "moment";
import { notesData } from "../../../../pages/NotesDocument/utilities/model/notes-document.model";
import { getInitials, getNameColor } from "../../../../core/utilities/constants/core.constant.ts";
import { useSearchParams } from "react-router-dom";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";

type NotePopupProps = {
  isActive: boolean;
  onCancel: () => void;
  topOffset?: number;
  onEditNote?: (rowData: notesData) => void;
  onDeleteNote?: (rowData: notesData) => void;
  data: any;
  setShowNotePopup: (data: any) => void
  setActiveTab: any
};

const NotePopup: React.FC<NotePopupProps> = ({
  isActive,
  onCancel,
  topOffset = 0,
  onEditNote,
  onDeleteNote,
  data,
  setShowNotePopup,
  setActiveTab
}) => {
  const [queryParams] = useSearchParams()
  const notesId = queryParams.get('notesId');
  const resourceId = queryParams.get('resourceId');
  const resourceType = queryParams.get('resourceType');

  const [singleNoteData, setSingleNoteData] = useState<any>(null)


  useEffect(() => {
    if (notesId && resourceId && resourceType) {
      const loadNoteFromUrl = async () => {
        const payload = {
          noteId: notesId,
          resourceId,
          resourceType,
        };

        try {
          const resp = await axiosInstance.post(
            endpoints.notes.getSinleNote,
            payload
          );
          const note = resp.data?.rdata;

          if (note) {
            setSingleNoteData(note);
            setShowNotePopup(true);
            setActiveTab("Notes");
          }
        } catch (e) {
          console.error("Failed to load note from URL", e);
        }
      };

      loadNoteFromUrl();
    }
    // If any of the three params disappear → close popup
    else {
      setShowNotePopup(false);
      setSingleNoteData(null);
    }
  }, [notesId, resourceId, resourceType, setSingleNoteData, setShowNotePopup]);

  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={onCancel} topOffset={topOffset}>
    {singleNoteData !== null &&  <div className="customer-note-container" onClick={(e) => e.stopPropagation()}>
        <div className="customer-note-ellipsis" onClick={onCancel} />
        <div className="empty-layer"></div>

        <div className="custom-note-popup-header">
          <h2>Note Details</h2>
          <button className="close-btn" onClick={onCancel}>
            <img src={CloseCircle} alt="Close" />
          </button>
        </div>


        <div className="note-text">{singleNoteData?.noteDetail}</div>

        <div className="note-footer">
          <div className="user-info">
            <div className="note-avatar" style={{ backgroundColor: getNameColor(singleNoteData?.userName ?? ''), fontSize: '14px' }}>{getInitials(singleNoteData?.userName ?? '')}</div>
            <div>
              <div className="name">{singleNoteData?.userName}</div>
              <div className="timestamp-wrapper">
                <div className="timestamp">
                  {singleNoteData?.createdAt &&
                    moment.utc(singleNoteData.createdAt).local().format("DD MMM YYYY | hh:mm A")}
                </div>
              </div>
            </div>
          </div>

          <div className="note-actions">
            <button
              onClick={() => {
                onCancel();
                onEditNote?.(data || singleNoteData);
              }}
            >
              <img src={Pencil} alt="edit" />
            </button>
            <button
              onClick={() => {
                onDeleteNote?.(data || singleNoteData);
              }}
            >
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

export default NotePopup;
