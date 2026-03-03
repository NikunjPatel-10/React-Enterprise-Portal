import { useEffect, useRef, useState } from "react";
import {
  Pencil,
  Eye,
  MenuTable,
  PencilOutline, StarFilled, StarOutline,
} from "../../../../../shared/utilities/assets/shared.assets";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import {
  CheckRolesAccessForLoggedInUser,
  UNIT_ADD_ROLE,
  ORG_ADMIN_ROLE,
  UNIT_GETBYID_ROLE,
} from "../../../../../core/components/routes/RoleConstants";
import Tooltip from "../../../../../shared/components/Tooltip/Tooltip";
import { ROUTES } from "../../../../../core/utilities/constants/routes";
import "../UnitListTable.css";
import styles
  from "../../../../../shared/components/Table/components/CustomerTable/CustomerTableRow/CustomerTableRow.module.css";
import axiosInstance, {endpoints} from "../../../../../utils/axios.ts";
import TableActionsPopoverMenu from "../../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";
import {CommonFlag} from "../../../../../core/utilities/enums/core.enum.ts";


interface UnitListTableRowProps {
  unit: any;
  index: number;
  onRefreshApi: any;
}

const UnitListTableRow = ({ unit, index ,onRefreshApi}: UnitListTableRowProps) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const navigate = useNavigate();

  const renderActionIcons = (
    rowData: Record<string, string | number | boolean>
  ) => {
    const isSystemField = unit.type === "SystemField";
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
            UNIT_GETBYID_ROLE,
            ORG_ADMIN_ROLE,
          ]) && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                navigate(`${ROUTES.UNIT_DETAILS}?unitId=${rowData.unitId}`);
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
                  navigate(`${ROUTES.UPDATE_UNIT_SETUP}?unitId=${rowData.unitId}`);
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
  }, [unit]);

  const handleRowClick = (
    rowData: Record<string, string | number | boolean>
  ) => {
    console.log("handle Row clicked:", rowData);
  };

  // Function to check if row is active
  const isRowActive = (index: number) => {
    return hoveredRow === index || popoverOpenRow === index;
  };

  const addTofavourite = async (unitId: any, isImportantStatus: any) => {
    try {
      const response = await axiosInstance.post<any>(
          endpoints.unit.unitIsImportant,
          {
            isImportantStatus: isImportantStatus === CommonFlag.YES ?  CommonFlag.NO : CommonFlag.YES,
            resourceId: unitId,
          }
      );
      const res = response.data;
      if (res.rcode === 200) {
        if (onRefreshApi) {
          onRefreshApi({});
        }
      }
    } catch (error) {
      console.log(error);
    }
  };


  return (
    <tr
      key={unit.unitId}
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
      onClick={() => handleRowClick(unit)}
      className={isRowActive(index) ? "hovered" : ""}
      ref={(el) => (rowRefs.current[index] = el)}
    >
      <td className='dashboard-table-cell'>
        <span
            className={styles.starIcon}
            onClick={()=>{
              addTofavourite(
                  unit.unitId,
                  unit.isImportant
              ).then((r) => console.log(r));
            }}
        >
          {unit?.isImportant === CommonFlag.YES ? (
              <img src={StarFilled} alt="Starred" />
          ) : (
              <img src={StarOutline} alt="Not Starred" />
          )}
        </span>
      </td>
      <td className="dashboard-table-cell">{unit.unitName}</td>
      <td className="dashboard-table-cell">{unit.isActive ? "Active" : "In Active"}</td>
      <td className="dashboard-table-cell">
        {truncateDescription(unit.description)}
      </td>
      <td className="dashboard-table-cell">
        <div>
          <div>{moment(unit.createdAt).format("DD MMM YYYY")}</div>
          <div>{moment(unit.createdAt).format("hh:mm A")}</div>
        </div>
      </td>
      <td className="dashboard-table-cell">{unit.createdBy}</td>
      <td className="dashboard-table-cell">
        <div>
          <div>{moment(unit.updatedAt).format("DD MMM YYYY")}</div>
          <div>{moment(unit.updatedAt).format("hh:mm A")}</div>
        </div>
      </td>
      <td className="dashboard-table-cell">{unit.updatedBy}</td>
      <div
        className={`menu-option ${isRowActive(index) ? "visible" : ""}`}
        style={{ height: rowHeights[index] }}
      >
        {renderActionIcons(unit)}
      </div>
    </tr>
  );
};

export default UnitListTableRow;
