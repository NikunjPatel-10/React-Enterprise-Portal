import React, { useState } from "react";
import "./NoteCard.css";

import { notesData } from "../../utilities/model/notes-document.model.ts";
import moment from "moment";
import { MenuTable, Delete, Eye, Pencil } from "../../../../shared/utilities/assets/shared.assets";
import { getInitials, getNameColor } from "../../../../core/utilities/constants/core.constant.ts";
import TableActionsPopoverMenu from "../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";

interface CustomerNoteCardProps {
  data: notesData;
  onViewNote?: (note: notesData) => void;
  onEditNote?: (note: notesData) => void;
  onDeleteNote?: (note: notesData) => void;
    onSortChange?: (sort: string) => void;

}

const CustomerNoteCard: React.FC<CustomerNoteCardProps> = ({
  data,
  onViewNote,
  onEditNote,
  onDeleteNote,
                                                               onSortChange,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const isActive = isHovered || popoverOpen;

  return (
    <div
      className={`customer-note-card ${isActive ? "hovered" : ""}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="card-header">
        <div className="card-text">
          <h3 className="note-title">Note</h3>
          <p className="note-description">{data?.noteDetail}</p>
        </div>
     <TableActionsPopoverMenu
  position="left"               
  onOpenChange={(open: boolean) => {
              setPopoverOpen(open);
              if (!open) {
                setIsHovered(false);
              } else {
                setIsHovered(true);
              }
            }}
  trigger={
    <button
      type="button"
      className="menu-button"
    >
      <img src={MenuTable} alt="More" className="table-menu-icon" />
    </button>
  }
>
  {/* Menu items */}
  <div
    onClick={(e) => {
      setPopoverOpen(false);  
      onViewNote?.(data);
    }}
    className="popover-menu-item"
  >
    <img src={Eye} alt="View" className="table-menu-icon" /> View Note
  </div>

  <div
    onClick={(e) => {
      setPopoverOpen(false);
      onEditNote?.(data);
    }}
    className="popover-menu-item"
  >
    <img src={Pencil} alt="Edit" className="table-menu-icon" /> Edit Note
  </div>

  <div
    onClick={(e) => {
      onDeleteNote?.(data);
      setPopoverOpen(false);
    }}
    className="popover-menu-item"
  >
    <img src={Delete} alt="Delete" className="table-menu-icon" /> Delete Note
  </div>
</TableActionsPopoverMenu>
       
      </div>

      <div className="card-footer">
        <div className="user-info">
          <div
            className="avatar"
            style={{
              backgroundColor: getNameColor(data.userName ?? ""),
              fontSize: "14px",
            }}
          >
            {getInitials(data.userName ?? "")}
          </div>
          <span className="user-name">{data.userName}</span>
        </div>

        <div className="timestamp-notes">
          <div className="date-note">
            {moment.utc(data.timeStamp).local().format("DD MMM YYYY")}
          </div>
          <div className="time-note">
            {moment.utc(data.timeStamp).local().format("hh:mm A")}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerNoteCard;