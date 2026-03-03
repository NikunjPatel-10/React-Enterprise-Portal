"use client";

import { useState } from "react";
// import styles from "../../../../UnitMaster/component/UnitMasterListTable/UnitMasterListTableRow/UnitMasterListTableRow.module.css";
import styles from "./GstCategorySetupListTableRow.module.css";

import PopoverMenu from "../../../../../shared/components/Popover/Popover";
import StatusTag from "../../../../../shared/components/StatusTag/StatusTag";
import {
  MenuTable,
  Pencil,
  InfoCircle,
  Eye,
} from "../../../../../shared/utilities/assets/shared.assets";
import { StockCategory } from "../../../utilities/services/gst-category.service.tsx";
import Tooltip from "../../../../../shared/components/Tooltip/Tooltip.tsx";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "../../../../../core/utilities/constants/routes.tsx";
import TableActionsPopoverMenu from "../../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";

interface StockCategoryTableRowProps {
  category: StockCategory;
  index: number;
  rowRefs: React.MutableRefObject<(HTMLTableRowElement | null)[]>;
  rowHeights: number[];
  onRowClick?: (rowData: StockCategory) => void;
  onEdit?: (rowData: StockCategory) => void;
  onView?: (rowData: StockCategory) => void;
  popoverOpenRow: number | null;
  setPopoverOpenRow: React.Dispatch<React.SetStateAction<number | null>>;
}

const GstCategorySetupListTableRow = ({
  category,
  index,
  rowRefs,
  rowHeights,
  onRowClick,
  onEdit,
  onView,
  popoverOpenRow,
  setPopoverOpenRow,
}: StockCategoryTableRowProps) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const navigate = useNavigate()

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
          onOpenChange={(isOpen: boolean, id: number) => {
            setPopoverOpenRow(isOpen ? id : null);
            if (isOpen) {
              setHoveredRow(null);
            }
          }}
        >
          <div
            onClick={(e) => {
              e.stopPropagation();
              navigate(`${ROUTES.UPDATE_GST_CATEGORY_SETUP}?gstCategoryId=${category.categoryId}`);
              // onEdit?.(category);
            }}
          >
            <img src={Pencil} alt="Edit" className={styles.tableMenuIcon} />{" "}
            Edit
          </div>
          <div
            onClick={(e) => {
              e.stopPropagation();
              navigate(`${ROUTES.VIEW_GST_CATEGORY_SETUP}?gstCategoryId=${category.categoryId}`);
              // onView?.(category);
            }}
          >
            <img src={Eye} alt="Edit" className={styles.tableMenuIcon} /> View
          </div>
        </TableActionsPopoverMenu>
      </div>
    );
  };

  const handleRowClick = () => {
    if (onRowClick) {
      onRowClick(category);
    }
  };

  const isRowActive = () => {
    return popoverOpenRow === index || hoveredRow === index;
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
      data-category={JSON.stringify(category)}
    >
      <td className={styles.dashboardTableCell}>
        {category.categoryId.substring(0, 8)}...
      </td>
      <td className={styles.dashboardTableCell}>{category.categoryName}</td>
      <td className={styles.dashboardTableCell}>
        {category.isLedgerAccRequired ? "Yes" : "No"}
      </td>
      <td className={styles.dashboardTableCell}>
        {category.isActive ? (
          <StatusTag status="Active">
            <Tooltip
              content="Category is active and operational"
              position="bottom-left"
            >
              <img src={InfoCircle} alt="Info" />
            </Tooltip>
          </StatusTag>
        ) : (
          <StatusTag status="Inactive" />
        )}
      </td>
      <td className={styles.dashboardTableCell}>
        {category.description ?? "-"}
      </td>
      <td className={styles.dashboardTableCell}>
        {" "}
        <div>{moment(category.createdAt).format("MM/DD/YYYY")}</div>
        <div>{moment(category.createdAt).format("hh:mm A")}</div>
      </td>
      <td className={styles.dashboardTableCell}>{category.createdBy ?? "-"}</td>
      <td className={styles.dashboardTableCell}>
        {" "}
        <div>{moment(category.updatedAt).format("MM/DD/YYYY")}</div>
        <div>{moment(category.updatedAt).format("hh:mm A")}</div>
      </td>
      <td className={styles.dashboardTableCell}>{category.updatedBy ?? "-"}</td>

      <div
        className={`${styles.menuOption} ${isRowActive() ? styles.visible : ""
          }`}
        style={{ height: rowHeights[index] || "100%" }}
      >
        {renderActionIcons()}
      </div>
    </tr>
  );
};

export default GstCategorySetupListTableRow;
