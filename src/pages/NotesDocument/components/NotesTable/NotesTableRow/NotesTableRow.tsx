"use client";

import { useState } from "react";
import styles from "../NotesTable.module.css";

import moment from "moment";
import {
  Eye,
  Pencil,
  Delete,
  MenuTable,
} from "../../../../../shared/utilities/assets/shared.assets";
import { notesData } from "../../../utilities/model/notes-document.model";
import TableActionsPopoverMenu from "../../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";
import { useNavigate } from "react-router-dom";

interface NotesTableRowProps {
  note: notesData;
  index: number;
  rowRefs: React.MutableRefObject<(HTMLTableRowElement | null)[]>;
  rowHeights: number[];
  onRowClick?: (rowData: {
    userName: string;
    dateAdded: string;
    timeAdded: string;
    note: string;
  }) => void;
  onDeleteNote?: (rowData: notesData) => void;
  onEditNote?: (rowData: notesData) => void;
  onViewNote?: (rowData: notesData) => void;
  popoverOpenRow: number | null;
  setPopoverOpenRow: React.Dispatch<React.SetStateAction<number | null | undefined>>;
}

const NotesTableRow = ({
  note,
  index,
  rowRefs,
  rowHeights,
  onRowClick,
  onDeleteNote,
  onEditNote,
  onViewNote,
  popoverOpenRow,
  setPopoverOpenRow,
}: NotesTableRowProps) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const navigate = useNavigate();

  const renderActionIcons = () => {
    return (
      <div>
        <TableActionsPopoverMenu
          position="left"
          index={index}
          trigger={
            <div className={styles.menuButton}>
              <img
                src={MenuTable}
                alt="More"
                className={styles.tableMenuIcon}
              />
            </div>
          }
          onOpenChange={(isOpen: boolean, id: number | undefined) => {
            setPopoverOpenRow(isOpen ? id ?? null : null);
            if (isOpen) {
              setHoveredRow(null);
            }
          }}
        >
          {/* View */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onViewNote?.(note);
              setPopoverOpenRow(null);
            }}
          >
            <img src={Eye} alt="View" className={styles.tableMenuIcon} /> View
          </div>

          {/* Edit */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onEditNote?.(note);
                 setPopoverOpenRow(null);
            }}
          >
            <img src={Pencil} alt="Edit" className={styles.tableMenuIcon} /> Edit
          </div>

          {/* Delete */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDeleteNote?.(note);
                 setPopoverOpenRow(null);
            }}
          >
            <img src={Delete} alt="Delete" className={styles.tableMenuIcon} /> Delete
          </div>
        </TableActionsPopoverMenu>
      </div>
    );
  };

  const handleRowClick = () => {
    if (onRowClick) {
      onRowClick({
        userName: note.userName,
        dateAdded: moment.utc(note.createdAt).local().format("DD MMM YYYY"),
        timeAdded: moment.utc(note.createdAt).local().format("hh:mm A"),
        note: note.noteDetail || "",
      });
    }
  };

  const isRowActive = () => {
    return (
      hoveredRow === index ||
      popoverOpenRow === index 
    );
  };

  return (
    <tr
      ref={(el) => (rowRefs.current[index] = el)}
      onMouseEnter={(e) => {
        e.stopPropagation();
        if (popoverOpenRow === null) {
          setHoveredRow(index);
        }
      }}
      onMouseLeave={(e) => {
        e.stopPropagation();
        if (popoverOpenRow === null) {
          setHoveredRow(null);
        }
      }}
      onClick={handleRowClick}
      className={isRowActive() ? styles.hovered : ""}
      data-note={JSON.stringify(note)}
    >
      <td className={styles.dashboardTableCell}>{note.userName}</td>
      <td className={styles.dashboardTableCell}>
        {note.noteDetail?.slice(0, 50)}
        {note.noteDetail && note.noteDetail.length > 50 && "..."}
      </td>

      <td className={styles.dashboardTableCell}>
        <div>{moment.utc(note.createdAt).local().format("DD MMM YYYY")}</div>
        <div>{moment.utc(note.createdAt).local().format("hh:mm A")}</div>
      </td>

      <td className={styles.dashboardTableCell}>
        <div>{moment.utc(note.updatedAt).local().format("DD MMM YYYY")}</div>
        <div>{moment.utc(note.updatedAt).local().format("hh:mm A")}</div>
      </td>

      {/* Action menu column (hidden until hover/active) */}
      <div
        className={`${styles.menuOption} ${isRowActive() ? styles.visible : ""}`}
        style={{ height: rowHeights[index] || "100%" }}
      >
        {renderActionIcons()}
      </div>
    </tr>
  );
};

export default NotesTableRow;