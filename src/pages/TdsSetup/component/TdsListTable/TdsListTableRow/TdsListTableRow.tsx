import { useEffect, useRef, useState } from "react";
import { Pencil, Eye, InfoCircle, Delete, MenuTable } from "../../../../../shared/utilities/assets/shared.assets";
import { useNavigate } from "react-router-dom";
import moment from "moment"; // Import Moment.js
import { CheckRolesAccessForLoggedInUser, TDS_TCS_ADD_ROLE, ORG_ADMIN_ROLE, TDS_TCS_GETBYID_ROLE } from "../../../../../core/components/routes/RoleConstants";
import Tooltip from "../../../../../shared/components/Tooltip/Tooltip";
import { ROUTES } from "../../../../../core/utilities/constants/routes";
import TableActionsPopoverMenu from "../../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover";

interface TdsListTableRowProps {
  tds: any;
  index: number;
}

const TdsListTableRow = ({ tds, index }: TdsListTableRowProps) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const navigate = useNavigate();
  const isSystemField = tds.type === "SystemField";

  const renderActionIcons = (rowData: Record<string, string | number | boolean>) => {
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
          {CheckRolesAccessForLoggedInUser([
            TDS_TCS_GETBYID_ROLE,
            ORG_ADMIN_ROLE,
          ]) && (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`${ROUTES.TDS_DETAILS}?tdsId=${rowData.tdsTcsId}`);
                }}
              >
                <img src={Eye} alt="View" className="table-menu-icon" /> View
              </div>
            )}
          {CheckRolesAccessForLoggedInUser([
            TDS_TCS_ADD_ROLE,
            ORG_ADMIN_ROLE,
          ]) && (
              isSystemField ? (
                <Tooltip
                  content="System Field is not updatable"
                  position="bottom-left"
                >
                  <div>
                    <img src={Pencil} alt="Edit" className="table-menu-icon" /> Edit
                  </div>
                </Tooltip>
              ) : (
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`${ROUTES.UPDATE_TDS}?tdsId=${rowData.tdsTcsId}`);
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

  // Truncate description to 80 characters
  const truncateDescription = (description: string) => {
    if (description.length > 80) {
      return description.slice(0, 80) + "...";
    }
    return description;
  };



  // This useEffect updates the row heights state
  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [tds]);

  const handleRowClick = (rowData: Record<string, string | number | boolean>) => {
    console.log("handle Row clicked:", rowData);
  };

  // Function to check if row is active
  const isRowActive = (index: number) => {
    return hoveredRow === index || popoverOpenRow === index;
  };

  return (
    <tr
      key={tds.tdsTcsId}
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
      onClick={() => handleRowClick(tds)}
      className={isRowActive(index) ? "hovered" : ""}
      ref={(el) => (rowRefs.current[index] = el)}
    >
      <td className="dashboard-table-cell">{tds.tdsName}</td>
      <td className="dashboard-table-cell">{tds.type}</td>
      <td className="dashboard-table-cell">{tds.percentage}%</td>
      <td className="dashboard-table-cell">{tds.isActive ? "Active" : "In Active"}</td>
      <td className="dashboard-table-cell">{truncateDescription(tds.description)}</td>
      <td className="dashboard-table-cell">
        <div>
          <div>{moment(tds.createdAt).format("DD MMM YYYY")}</div>
          <div>{moment(tds.createdAt).format("hh:mm A")}</div>
        </div>
      </td>
      <td className="dashboard-table-cell">{tds.createdBy}</td>
      <td className="dashboard-table-cell">
        <div>
          <div>{moment(tds.updatedAt).format("DD MMM YYYY")}</div>
          <div>{moment(tds.updatedAt).format("hh:mm A")}</div>
        </div>
      </td>
      <td className="dashboard-table-cell">{tds.updatedBy}</td>
      <div className={`menu-option ${isRowActive(index) ? "visible" : ""}`} style={{ height: rowHeights[index] }}>
        {renderActionIcons(tds)}
      </div>
    </tr>
  );
};

export default TdsListTableRow;