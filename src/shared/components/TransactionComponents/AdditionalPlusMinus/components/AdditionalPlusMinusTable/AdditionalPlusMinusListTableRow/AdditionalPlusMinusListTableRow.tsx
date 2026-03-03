import { useEffect, useRef, useState } from "react";
import {
  Pencil,
  MenuTable,
  PencilOutline,
  Delete,
} from "../../../../../../../shared/utilities/assets/shared.assets";
import {
  CheckRolesAccessForLoggedInUser,
  UNIT_ADD_ROLE,
  ORG_ADMIN_ROLE,
  UNIT_GETBYID_ROLE,
} from "../../../../../../../core/components/routes/RoleConstants";
import Tooltip from "../../../../../../../shared/components/Tooltip/Tooltip";
import TableActionsPopoverMenu from "../../../../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";

interface AdditionalPlusMinusTableRowProps {
  ledgerAdjustment: any;
  index: number;
  onEdit?: (id: any) => void;
  onDelete?: (id: any) => void;
}

const AdditionalPlusMinusTableRow = ({
  ledgerAdjustment,
  index,
  onEdit,
  onDelete,
}: AdditionalPlusMinusTableRowProps) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);

  const isSystemField = ledgerAdjustment.type === "SystemField";

  const renderActionIcons = () => {
    return (
      <div>
        <TableActionsPopoverMenu
          position="left"
          index={index}
          trigger={
            <div className="menu-button">
              <img
                src={MenuTable}
                alt="More"
                className="table-menu-icon"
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
          {/* Remove */}
          {CheckRolesAccessForLoggedInUser([UNIT_GETBYID_ROLE, ORG_ADMIN_ROLE]) && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(ledgerAdjustment.id);
                setPopoverOpenRow(null);
              }}
            >
              <img src={Delete} alt="Remove" className="table-menu-icon" /> Remove
            </div>
          )}

          {/* Edit */}
          {CheckRolesAccessForLoggedInUser([UNIT_ADD_ROLE, ORG_ADMIN_ROLE]) && (
            isSystemField ? (
              <Tooltip
                content="System Field cannot be edited"
                position="bottom-left"
              >
                <div style={{ display: "flex", alignItems: "center", opacity: 0.5, cursor: "not-allowed" }}>
                  <img src={PencilOutline} alt="Edit" className="table-menu-icon" /> Edit
                </div>
              </Tooltip>
            ) : (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit?.(ledgerAdjustment.id);
                  setPopoverOpenRow(null);
                }}
              >
                <img src={Pencil} alt="Edit" className="table-menu-icon" /> Edit
              </div>
            )
          )}
        </TableActionsPopoverMenu>
      </div>
    );
  };

  // Update row heights when data changes
  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [ledgerAdjustment]);

  const isRowActive = () => hoveredRow === index || popoverOpenRow === index;


  return (
    <tr
      onMouseEnter={() => {
        if (popoverOpenRow === null) {
          setHoveredRow(index);
        }
      }}
      onMouseLeave={() => {
        if (popoverOpenRow === null) {
          setHoveredRow(null);
        }
      }}
      // onClick={handleRowClick}
      className={isRowActive() ? "hovered" : ""}
      ref={(el) => (rowRefs.current[index] = el)}
    >
      {/* Data Columns */}
      <td className="dashboard-table-cell">{ledgerAdjustment.adjustment}</td>
      <td className="dashboard-table-cell">{ledgerAdjustment.ledgerId}</td>
      <td className="dashboard-table-cell">{ledgerAdjustment.amount}</td>

      {/* Overlay Action Menu (absolutely positioned via CSS) */}
      <div
        className={`menu-option ${isRowActive() ? "visible" : ""}`}
        style={{ height: rowHeights[index] || "auto" }}
      >
        {renderActionIcons()}
      </div>
    </tr>
  );
};

export default AdditionalPlusMinusTableRow;