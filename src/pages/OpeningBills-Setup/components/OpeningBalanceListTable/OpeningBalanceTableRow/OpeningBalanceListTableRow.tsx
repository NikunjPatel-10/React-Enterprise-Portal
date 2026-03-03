import { useEffect, useRef, useState } from "react";
import {
  Pencil,
  Eye,
  MenuTable,
  PencilOutline,
} from "../../../../../shared/utilities/assets/shared.assets";
import { useNavigate } from "react-router-dom";
import moment from "moment"; // Import Moment.js
import {
  CheckRolesAccessForLoggedInUser,
  UNIT_ADD_ROLE,
  ORG_ADMIN_ROLE,
  UNIT_GETBYID_ROLE,
} from "../../../../../core/components/routes/RoleConstants";
import PopoverMenu from "../../../../../shared/components/Popover/Popover";
import Tooltip from "../../../../../shared/components/Tooltip/Tooltip";


interface OpeningBalanceListTableRowProps {
  openingBalance: any;
  index: number;
  onEdit?: (rowData: any) => void;
}

const OpeningBalanceListTableRow = ({ openingBalance, index, onEdit }: OpeningBalanceListTableRowProps) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const navigate = useNavigate();

  const renderActionIcons = (
    rowData: Record<string, string | number | boolean>
  ) => {
    const isSystemField = openingBalance.type === "SystemField";
    return (
      <div>
        <PopoverMenu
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
          {CheckRolesAccessForLoggedInUser([
            UNIT_GETBYID_ROLE,
            ORG_ADMIN_ROLE,
          ]) && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                navigate("/openingBalance-setup/openingBalance-details", {
                  state: { unitData: rowData },
                });
              }}
            >
              <img src={Eye} alt="View" className="table-menu-icon" /> View
            </div>
          )}
          {CheckRolesAccessForLoggedInUser([
            UNIT_ADD_ROLE,
            ORG_ADMIN_ROLE,
          ]) && (
            isSystemField ? (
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
                  navigate("/openingBalance-setup/update-openingBalance", {
                    state: { unitData: rowData },
                  });
                }}
              >
                <img src={Pencil} alt="Edit" className="table-menu-icon" /> Edit
              </div>
            )
          )}
        </PopoverMenu>
      </div>
    );
  };



  // This useEffect updates the row heights state
  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [openingBalance]);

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
      key={openingBalance.unitId}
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
      onClick={() => handleRowClick(openingBalance)}
      className={isRowActive(index) ? "hovered" : ""}
      ref={(el) => (rowRefs.current[index] = el)}
    >
      <td className="dashboard-table-cell">{openingBalance.ledgerAccountName}</td>
      <td className="dashboard-table-cell">{openingBalance.ledgerAccountCode}</td>
      
      <td className="dashboard-table-cell">{openingBalance.debitBalance}</td>
      
      <td className="dashboard-table-cell">{openingBalance.creditBalance}</td>
            <td className="dashboard-table-cell">{openingBalance.openingBillsCount}</td>
      <div
        className={`menu-option ${isRowActive(index) ? "visible" : ""}`}
        style={{ height: rowHeights[index] }}
      >
        {/* {renderActionIcons(openingBalance)} */}  {CheckRolesAccessForLoggedInUser([
            UNIT_ADD_ROLE,
            ORG_ADMIN_ROLE,
          ]) && (
        (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit?.(openingBalance);
                }}
                style={{cursor:"pointer"}}
              >
                <img src={Pencil} alt="Edit" className="table-menu-icon"  />
              </div>
            )
          )}
      </div>
    </tr>
  );
};

export default OpeningBalanceListTableRow;
