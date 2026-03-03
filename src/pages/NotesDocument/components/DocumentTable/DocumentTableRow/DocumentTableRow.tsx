"use client";

import { useState } from "react";
import styles from "./../DocumentTable.module.css";
import StatusTag from "../../../../../shared/components/StatusTag/StatusTag";
import {
  Download,
  Eye,
  Pencil,
  Delete,
  MenuTable,
} from "../../../../../shared/utilities/assets/shared.assets";
import { documentData } from "../../../utilities/model/notes-document.model";
import moment from "moment";
import { base64ToFile } from "../../../../../shared/utilities/functions/base64ToFile";
import { getProfileImageFile } from "../../../../Customer-Form/utilities/services/customer-form.service";
import SelectPopover from "../../../../../shared/components/Popover/SelectPopover";
import { useNavigate } from "react-router-dom";
import TableActionsPopoverMenu from "../../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover";

interface DocumentTableRowProps {
  documentData: documentData;
  index: number;
  rowRefs: React.MutableRefObject<(HTMLTableRowElement | null)[]>;
  rowHeights: number[];
  onRowClick?: (rowData: { documentName: string; dateUploaded: string; fileType: string; status: string }) => void;
  onDeleteDocument?: (rowData: documentData) => void;
  onEditDocument?: (rowData: documentData) => void;
  onViewDocument?: (rowData: documentData) => void;
  onDownload?: (rowData: documentData) => void;
  popoverOpenRow: number | null;
  setPopoverOpenRow: React.Dispatch<React.SetStateAction<number | null | undefined>>;
}

const DocumentTableRow = ({
  documentData,
  index,
  rowRefs,
  rowHeights,
  onRowClick,
  onDeleteDocument,
  onEditDocument,
  onViewDocument,
  onDownload,
  popoverOpenRow,
  setPopoverOpenRow,
}: DocumentTableRowProps) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
const navigate = useNavigate();
  const handleDownloadFile = async () => {
    if (documentData?.fileMastId) {
      try {
        const response = await getProfileImageFile(documentData.fileMastId);
        const res = response.data;
        if (res.rcode === 200 && res?.rdata?.fileBase64 && res?.rdata?.fileName) {
          const file = base64ToFile(res.rdata.fileBase64, res.rdata.fileName, res?.rdata?.fileType || 'application/octet-stream');
          const blobUrl = URL.createObjectURL(file);

          const a: any = document.createElement("a");
          a.href = blobUrl;
          a.download = res.rdata.fileName;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);

          // Clean up
          URL.revokeObjectURL(blobUrl);
          onDownload?.(documentData); // Call onDownload prop if provided
        }
      } catch (error) {
        console.error("Error downloading file:", error);
      }
    }
  };

  const renderActionIcons = () => {
    return (
      <div>
        <TableActionsPopoverMenu
          position="left"
          onOpenChange={(open: boolean) => {
            setPopoverOpenRow(open ? index : null);
            if (open) {
              setHoveredRow(null);
            }
          }}
          trigger={
            <button type="button" className={styles.menuButton}>
              <img
                src={MenuTable}
                alt="More"
                className={styles.tableMenuIcon}
              />
            </button>
          }
        >
          <div
            onClick={() => {
              setPopoverOpenRow(null);
              onViewDocument?.(documentData);
            }}
            className="popover-menu-item"
          >
            <img src={Eye} alt="View" className="table-menu-icon" /> View
          </div>
          <div
            onClick={() => {
              setPopoverOpenRow(null);
              onEditDocument?.(documentData);
            }}
            className="popover-menu-item"
          >
            <img src={Pencil} alt="Edit" className="table-menu-icon" /> Edit
          </div>
          <div
            onClick={() => {
              setPopoverOpenRow(null);
              onDeleteDocument?.(documentData);
            }}
            className="popover-menu-item"
          >
            <img src={Delete} alt="Delete" className="table-menu-icon" /> Delete
          </div>
          <div
            onClick={() => {
              setPopoverOpenRow(null);
              handleDownloadFile();
            }}
            className="popover-menu-item"
          >
            <img src={Download} alt="Download" className="table-menu-icon" /> Download
          </div>
        </TableActionsPopoverMenu>
      </div>
    );
  };

  const handleRowClick = () => {
    console.log(`Row clicked: ${documentData.documentName}, popoverOpenRow: ${popoverOpenRow}`);
    if (onRowClick) {
      onRowClick({
        documentName: documentData.documentName,
        dateUploaded: moment.utc(documentData.timeStamp).local().format("DD MMM YYYY"),
        fileType: documentData.fileType || "",
        status: documentData.status || "",
      });
    }
  };

  const isRowActive = () => {
    return hoveredRow === index || popoverOpenRow === index;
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
      data-document={JSON.stringify(documentData)}
    >
      <td className={styles.dashboardTableCell}>{documentData.userName}</td>
      <td className={styles.dashboardTableCell}>{documentData.documentName}</td>
      <td className={styles.dashboardTableCell}>{documentData.documentDescription?.slice(0, 50)}{documentData.documentDescription?.length > 50 && "..."}</td>
      <td className={styles.dashboardTableCell}>{documentData.fileName}</td>
      <td className={styles.dashboardTableCell}>
        <div>{moment.utc(documentData.createdAt).local().format("DD MMM YYYY")}</div>
        <div>{moment.utc(documentData.createdAt).local().format("hh:mm A")}</div>
      </td>
      <td className={styles.dashboardTableCell}>
        <div>{moment.utc(documentData.updatedAt).local().format("DD MMM YYYY")}</div>
        <div>{moment.utc(documentData.updatedAt).local().format("hh:mm A")}</div>
      </td>
      <div
        className={`${styles.menuOption} ${isRowActive() ? styles.visible : ""}`}
        style={{ height: rowHeights[index] -1 || "100%" }}
      >
        {renderActionIcons()}
      </div>
    </tr>
  );
};

export default DocumentTableRow;