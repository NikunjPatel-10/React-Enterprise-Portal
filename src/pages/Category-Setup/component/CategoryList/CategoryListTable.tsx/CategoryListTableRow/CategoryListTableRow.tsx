import moment from "moment";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CheckRolesAccessForLoggedInUser, UNIT_GETBYID_ROLE, ORG_ADMIN_ROLE, UNIT_ADD_ROLE } from "../../../../../../core/components/routes/RoleConstants.ts";
import { ROUTES } from "../../../../../../core/utilities/constants/routes";
import PopoverMenu from "../../../../../../shared/components/Popover/Popover";
import Tooltip from "../../../../../../shared/components/Tooltip/Tooltip";
import { MenuTable, Eye, PencilOutline, Pencil, StarFilled, StarOutline } from "../../../../../../shared/utilities/assets/shared.assets.ts";
import axiosInstance, { endpoints } from "../../../../../../utils/axios";
import './CategoryListTableRow.css'
import { CommonFlag } from "../../../../../../core/utilities/enums/core.enum.ts";
import TableActionsPopoverMenu from "../../../../../../shared/components/Popover/TableActionsPopover/TableActionsPopover.tsx";



interface UnitListTableRowProps {
  category: any;
  index: number;
  onRefreshApi: any;
  setCategoryData:any
}

const CategoryListTableRow = ({ category, index, onRefreshApi,setCategoryData }: UnitListTableRowProps) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const navigate = useNavigate();

  const toggleStar = () => {
    const updatedCustomers = [
        ...rowRefs.current.map((_, i) => ({
            ...(rowRefs.current[i]?.dataset.customer
                ? JSON.parse(rowRefs.current[i]?.dataset.customer)
                : category),
        })),
    ];
    updatedCustomers[index].Important = !updatedCustomers[index].Important;
    setCategoryData(updatedCustomers);
};

  const renderActionIcons = (
    rowData: Record<string, string | number | boolean>
  ) => {
    const isSystemField = category.type === "SystemField";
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
            
            ORG_ADMIN_ROLE,
          ]) && (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`${ROUTES.CATEGORY_DETAILS}?categoryId=${rowData.categoryId}`);
                }}
              >
                <img src={Eye} alt="View" className="table-menu-icon" /> View
              </div>
            )}
          {CheckRolesAccessForLoggedInUser([
            ORG_ADMIN_ROLE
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
                    navigate(`${ROUTES.UPDATE_CATEGORY}?categoryId=${rowData.categoryId}`);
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
  }, [category]);

  const handleRowClick = (
    rowData: Record<string, string | number | boolean>
  ) => {
    console.log("handle Row clicked:", rowData);
  };

  // Function to check if row is active
  const isRowActive = (index: number) => {
    return hoveredRow === index || popoverOpenRow === index;
  };

  const addTofavourite = async (categoryId: any, isImportantStatus: any) => {
    try {
      const response = await axiosInstance.post<any>(
        endpoints.category.categoryIsImportant,
        {
          isImportantStatus: isImportantStatus === CommonFlag.YES ? CommonFlag.NO : CommonFlag.YES,
          resourceId: categoryId,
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
      key={category.unitId}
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
      onClick={() => handleRowClick(category)}
      className={isRowActive(index) ? "hovered" : ""}
      ref={(el) => (rowRefs.current[index] = el)}
    >
      <td className='dashboard-table-cell'>
        <span
        style={{cursor:'pointer'}}
          className="starIcon"
          onClick={(e) => {
            e.stopPropagation();
            toggleStar();
          }}
        >

          <span
            className="starIcon"

            onClick={() => {
              addTofavourite(
                category.categoryId,
                category.isImportant
              ).then((r) => console.log(r));
            }}
          >
            {category?.isImportant === "YES" ? (
              <img src={StarFilled} alt="Starred" />
            ) : (
              <img src={StarOutline} alt="Not Starred" />
            )}
          </span>
        </span>
      </td>
      <td className="dashboard-table-cell">{category.categoryName}</td>
      <td className="dashboard-table-cell">{category.categoryCode}</td>
      <td className="dashboard-table-cell">{category.activeStatus ? "Active" : "In Active"}</td>
      <td className="dashboard-table-cell">
        {truncateDescription(category.categoryDescription)}
      </td>
      <td className="dashboard-table-cell">{category.categoryNameHierarchy}</td>

      <td className="dashboard-table-cell">
        <div>
          <div>{moment(category.createdAt).format("DD MMM YYYY")}</div>
          <div>{moment(category.createdAt).format("hh:mm A")}</div>
        </div>
      </td>
      <td className="dashboard-table-cell">{category.createdBy}</td>
      <td className="dashboard-table-cell">
        <div>
          <div>{moment(category.updatedAt).format("DD MMM YYYY")}</div>
          <div>{moment(category.updatedAt).format("hh:mm A")}</div>
        </div>
      </td>
      <td className="dashboard-table-cell">{category.updatedBy}</td>
      <div
        className={`menu-option ${isRowActive(index) ? "visible" : ""}`}
        style={{ height: rowHeights[index] }}
      >
        {renderActionIcons(category)}
      </div>
    </tr>
  );
};

export default CategoryListTableRow;
