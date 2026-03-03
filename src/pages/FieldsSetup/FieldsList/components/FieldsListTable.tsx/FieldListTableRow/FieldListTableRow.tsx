"use client";

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Delete,
  DeleteOutline,
  Eye,
  Pencil,
  PencilOutline,
  MenuTable,
} from "../../../../../../shared/utilities/assets/shared.assets";
import PopoverMenu from "../../../../../../shared/components/Popover/Popover";
import Tooltip from "../../../../../../shared/components/Tooltip/Tooltip";
import moment from "moment";
import { CheckRolesAccessForLoggedInUser, FIELD_ADD_ROLE, FIELD_GETBYID_ROLE, ORG_ADMIN_ROLE } from "../../../../../../core/components/routes/RoleConstants";
import { ROUTES } from "../../../../../../core/utilities/constants/routes";
import TableActionsPopoverMenu from "../../../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover";

interface FieldListTableRowProps {
  field: any;
  index: number;
}

const FieldListTableRow = ({ field, index }: FieldListTableRowProps) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const navigate = useNavigate();

  const renderActionIcons = (
    rowData: Record<string, string | number | boolean>
  ) => {
    const isSystemField = field.systemField === true;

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
          onOpenChange={(isOpen: boolean, id: number) => {
            setPopoverOpenRow(isOpen ? id : null);
            if (isOpen) {
              setHoveredRow(null);
            }
          }}
        >
          {CheckRolesAccessForLoggedInUser([ORG_ADMIN_ROLE, FIELD_GETBYID_ROLE]) && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                navigate(`${ROUTES.FIELD_DETAILS}?fieldId=${rowData.fieldId}`);
              }}
            >
              <img src={Eye} alt="View" className="table-menu-icon" /> View
            </div>
          )}

          {CheckRolesAccessForLoggedInUser([ORG_ADMIN_ROLE, FIELD_ADD_ROLE]) &&
            (isSystemField ? (
              <Tooltip
                content="System Field cannot be edited"
                position="bottom-left"
              >
        
                  <img src={PencilOutline} alt="Edit" className="table-menu-icon" /> Edit
          
              </Tooltip>
            ) : (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`${ROUTES.UPDATE_FIELD}?fieldId=${rowData.fieldId}`);
                }}
              >
                <img src={Pencil} alt="Edit" className="table-menu-icon" /> Edit
              </div>
            ))}
        </TableActionsPopoverMenu>
      </div>
    );
  };

  // Truncate description to 50 characters
  const truncateDescription = (description: string) => {
    if (description.length > 50) {
      return description.slice(0, 50) + "...";
    }
    return description;
  };

  // This useEffect updates the row heights state
  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [field]);

  const handleRowClick = (
    rowData: Record<string, string | number | boolean>
  ) => {
    console.log("handle Row clicked:", rowData);
  };

  // Function to check if row is active
  const isRowActive = (index: number) => {
    return hoveredRow === index || popoverOpenRow === index;
  };

  return (
    <tr
      key={field.fieldId}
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
      onClick={() => handleRowClick(field)}
      className={isRowActive(index) ? "hovered" : ""}
      ref={(el) => (rowRefs.current[index] = el)}
    >
      <td className="dashboard-table-cell">{field.fieldName}</td>
      <td className="dashboard-table-cell">{field.type}</td>
      <td className="dashboard-table-cell">{field.isActive ? "Yes" : "No"}</td>
      <td className="dashboard-table-cell">{field.defaultValue ?? "-"}</td>
      <td className="dashboard-table-cell">{field.sequenceNo ?? "-"}</td>
      <td className="dashboard-table-cell">
        {field.description ?truncateDescription(field.description):'-'}
      </td>
      <td className="dashboard-table-cell">
        <div>
          <div>{moment(field.createdAt).format("MM/DD/YYYY")}</div>
          <div>{moment(field.createdAt).format("hh:mm A")}</div>
        </div>
      </td>
      <td className="dashboard-table-cell">{field.createdBy}</td>
      <td className="dashboard-table-cell">
        <div>
          <div>{moment(field.updatedAt).format("MM/DD/YYYY")}</div>
          <div>{moment(field.updatedAt).format("hh:mm A")}</div>
        </div>
      </td>
      <td className="dashboard-table-cell">{field.updatedBy}</td>
     <div
             className={`menu-option ${
               isRowActive(index) ? "visible"  : ""
             }`}
             style={{ height: rowHeights[index] || "100%" }}
           >
             {renderActionIcons(field)}
           </div>
    </tr>
  );
};

export default FieldListTableRow;