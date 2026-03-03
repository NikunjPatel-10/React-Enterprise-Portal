import { useEffect, useRef, useState } from "react";
import {
  Pencil,
  Eye,
  MenuTable, StarFilled, StarOutline,
} from "../../../../../shared/utilities/assets/shared.assets";
import { useNavigate } from "react-router-dom";
import moment from "moment"; // Import Moment.js
import {
  CheckRolesAccessForLoggedInUser,
  HSN_SAC_CODE_ADD_ROLE,
  HSN_SAC_CODE_GETBYID_ROLE,
  ORG_ADMIN_ROLE,
} from "../../../../../core/components/routes/RoleConstants";
import Tooltip from "../../../../../shared/components/Tooltip/Tooltip";
import PopoverMenu from "../../../../../shared/components/Popover/Popover";
import { ROUTES } from "../../../../../core/utilities/constants/routes";
import styles
  from "../../../../../shared/components/Table/components/CustomerTable/CustomerTableRow/CustomerTableRow.module.css";
import axiosInstance, {endpoints} from "../../../../../utils/axios.ts";
import TableActionsPopoverMenu from "../../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";
import {CommonFlag} from "../../../../../core/utilities/enums/core.enum.ts";

interface HsnSacListTableRowProps {
  hsnSac: any;
  index: number;
  onRefreshApi: any;
}

const HsnSacListTableRow = ({ hsnSac, index,onRefreshApi }: HsnSacListTableRowProps) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const navigate = useNavigate();
const isSystemField = hsnSac.type === "SystemField";
  const renderActionIcons = (
) => {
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
            HSN_SAC_CODE_GETBYID_ROLE,
            ORG_ADMIN_ROLE,
          ]) && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                navigate(`${ROUTES.HSN_SAC_DETAILS}?hsnSacId=${hsnSac.hsnSacId}`);
              }}
            >
              <img src={Eye} alt="View" className="table-menu-icon" /> View
            </div>
          )}
          {CheckRolesAccessForLoggedInUser([
            HSN_SAC_CODE_ADD_ROLE,
            ORG_ADMIN_ROLE,
          ]) && (
            isSystemField ? (
              <Tooltip
                content="System Field cannot be edited"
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
                  navigate(`${ROUTES.UPDATE_HSN_SAC}?hsnSacId=${hsnSac.hsnSacId}`);
                
                }}
              >
                <img src={Pencil} alt="Edit" className="table-menu-icon" /> Edit
              </div>
            )
          )}
        </TableActionsPopoverMenu>
      </div>
  )
      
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
  }, [hsnSac]);

  const handleRowClick = (
    rowData: Record<string, string | number | boolean>
  ) => {
    console.log("handle Row clicked:", rowData);
  };

  // Function to check if row is active
  const isRowActive = (index: number) => {
    return hoveredRow === index || popoverOpenRow === index;
  };

  const addTofavourite = async (hsnSacId: any, isImportantStatus: any) => {
    try {
      const response = await axiosInstance.post<any>(
          endpoints.hsnSac.hsnIsImportant,
          {
            isImportantStatus: isImportantStatus === CommonFlag.YES ?  CommonFlag.NO : CommonFlag.YES,
            resourceId: hsnSacId,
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
      key={hsnSac.hsnSacId}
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
      onClick={() => handleRowClick(hsnSac)}
      className={isRowActive(index) ? "hovered" : ""}
      ref={(el) => (rowRefs.current[index] = el)}
    >
      <td className='dashboard-table-cell'>
        <span
            className={styles.starIcon}
            onClick={()=>{
              addTofavourite(
                  hsnSac.hsnSacId,
                  hsnSac.isImportant
              ).then((r) => console.log(r));
            }}
        >
          {hsnSac?.isImportant === CommonFlag.YES ? (
              <img src={StarFilled} alt="Starred" />
          ) : (
              <img src={StarOutline} alt="Not Starred" />
          )}
        </span>
      </td>
      <td className="dashboard-table-cell">{hsnSac.code}</td>
      <td className="dashboard-table-cell">{hsnSac.type}</td>
      <td className="dashboard-table-cell">{hsnSac?.gstGroupName || '-'}</td>
      <td className="dashboard-table-cell">{hsnSac.isActive ? "Yes" : "No"}</td>
      <td className="dashboard-table-cell">
        {truncateDescription(hsnSac.description)}
      </td>
      <td className="dashboard-table-cell">
        <div>
          <div>{moment(hsnSac.createdAt).format("MM/DD/YYYY")}</div>
          <div>{moment(hsnSac.createdAt).format("hh:mm A")}</div>
        </div>
        {/* {formatDate(hsnSac.createdAt)} */}
      </td>
      <td className="dashboard-table-cell">{hsnSac.createdBy}</td>
      <td className="dashboard-table-cell">
        <div>
          <div>{moment(hsnSac.updatedAt).format("MM/DD/YYYY")}</div>
          <div>{moment(hsnSac.updatedAt).format("hh:mm A")}</div>
        </div>
        {/* {formatDate(hsnSac.updatedAt)} */}
      </td>
      <td className="dashboard-table-cell">{hsnSac.updatedBy}</td>
      <div
        className={`menu-option ${isRowActive(index) ? "visible" : ""}`}
        style={{ height: rowHeights[index] }}
      >
        {renderActionIcons()}
      </div>
    </tr>
  );
};

export default HsnSacListTableRow;
