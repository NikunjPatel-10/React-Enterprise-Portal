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
import Tooltip from "../../../../../../shared/components/Tooltip/Tooltip";
import moment from "moment";
import { CheckRolesAccessForLoggedInUser, FORMULA_ADD_ROLE, FORMULA_GETBYID_ROLE, ORG_ADMIN_ROLE } from "../../../../../../core/components/routes/RoleConstants";
import { ROUTES } from "../../../../../../core/utilities/constants/routes";
import TableActionsPopoverMenu from "../../../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover";

interface FormulaListTableRowProps {
  formula: any;
  index: number;
}

const FormulaListTableRow = ({ formula, index }: FormulaListTableRowProps) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const navigate = useNavigate();

  const renderActionIcons = (
    rowData: Record<string, string | number | boolean>
  ) => {
    const isSystemFormula = formula.systemFormula === true;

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
          {CheckRolesAccessForLoggedInUser([ORG_ADMIN_ROLE, FORMULA_GETBYID_ROLE]) && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                navigate(`${ROUTES.FORMULA_DETAILS}?formulaId=${rowData.formulaId}`);
              }}
            >
              <img src={Eye} alt="View" className="table-menu-icon" /> View
            </div>
          )}
          {/* {CheckRolesAccessForLoggedInUser([ORG_ADMIN_ROLE, FORMULA_ADD_ROLE]) &&
            (isSystemFormula ? (
              <Tooltip
                content="System formula cannot be deleted"
                position="bottom-left"
              >
                <div>
                  <img src={DeleteOutline} alt="Delete" className="table-menu-icon" /> Delete
                </div>
              </Tooltip>
            ) : (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  // Add delete functionality here
                }}
              >
                <img src={Delete} alt="Delete" className="table-menu-icon" /> Delete
              </div>
            ))} */}

          {CheckRolesAccessForLoggedInUser([ORG_ADMIN_ROLE, FORMULA_ADD_ROLE]) &&
            (isSystemFormula ? (
              <Tooltip
                content="System formula cannot be edited"
                position="bottom-left"
              >
        
                  <img src={PencilOutline} alt="Edit" className="table-menu-icon" /> Edit
          
              </Tooltip>
            ) : (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                 navigate(`${ROUTES.UPDATE_FORMULA}?formulaId=${rowData.formulaId}`);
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
  }, [formula]);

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
      key={formula.formulaId}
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
      onClick={() => handleRowClick(formula)}
      className={isRowActive(index) ? "hovered" : ""}
      ref={(el) => (rowRefs.current[index] = el)}
    >
      <td className="dashboard-table-cell">{formula.formulaName}</td>
      <td className="dashboard-table-cell">{formula.isActive ? "Yes" : "No"}</td>
            <td className="dashboard-table-cell">{formula.systemFormula ? "Yes" : "No"}</td>
      <td className="dashboard-table-cell">
        {truncateDescription(formula.description)}
      </td>
      <td className="dashboard-table-cell">
        <div>
          <div>{moment(formula.createdAt).format("MM/DD/YYYY")}</div>
          <div>{moment(formula.createdAt).format("hh:mm A")}</div>
        </div>
      </td>
      <td className="dashboard-table-cell">{formula.createdBy}</td>
      <td className="dashboard-table-cell">
        <div>
          <div>{moment(formula.updatedAt).format("MM/DD/YYYY")}</div>
          <div>{moment(formula.updatedAt).format("hh:mm A")}</div>
        </div>
      </td>
      <td className="dashboard-table-cell">{formula.updatedBy}</td>
     <div
             className={`menu-option ${
               isRowActive(index) ? "visible"  : ""
             }`}
             style={{ height: rowHeights[index] || "100%" }}
           >
             {renderActionIcons(formula)}
           </div>
    </tr>
  );
};

export default FormulaListTableRow;