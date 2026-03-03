
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../ProductInvoiceListTable.css";
import { ProductLineItem } from "../../../../../../../store/ProductLineItemsContext";
import { ROUTES } from "../../../../../../../core/utilities/constants/routes";
import Tooltip from "../../../../../Tooltip/Tooltip";
import {
  CheckRolesAccessForLoggedInUser,
  ORG_ADMIN_ROLE,
  UNIT_ADD_ROLE,
  UNIT_GETBYID_ROLE,
} from "../../../../../../../core/components/routes/RoleConstants";
import TableActionsPopoverMenu from "../../../../../Popover/TableActionsPopover/TableActionsPopover";
import {
  GridFilled,
  Pencil,
  Eye,
  MenuTable,
  PencilOutline,
  Delete,
} from "../../../../../../utilities/assets/shared.assets";
interface ProductInvoiceListTableRowProps {
  productLineItem: ProductLineItem;
  index: number;
  onBarCodeClick: () => void;
  popoverOpenRow: number | null;
  setPopoverOpenRow: React.Dispatch<React.SetStateAction<number | null>>;
  onEditProduct?: (item: ProductLineItem) => void;
  onDeleteProduct?: (item: ProductLineItem) => void;
}
const ProductInvoiceListTableRow = ({
  productLineItem,
  index,
  onBarCodeClick,
  popoverOpenRow,
  setPopoverOpenRow,
  onEditProduct,
  onDeleteProduct,
}: ProductInvoiceListTableRowProps) => {

  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const navigate = useNavigate();
  const renderActionIcons = (
    rowData: Record<string, string | number | boolean>
  ) => {
    const isSystemField = productLineItem.type === "SystemField";
    return (
      <div>
        <TableActionsPopoverMenu
          position="left"
          index={index}
          trigger={
            <div className="menu-button">
              <img src={MenuTable} alt="More" className="table-menu-icon" />
            </div>
          }
          onOpenChange={(isOpen: boolean, id: number) => {
             setPopoverOpenRow(isOpen ? id ?? null : null);
            if (isOpen) {
              setHoveredRow(null);
            }
          }}
        >
          {CheckRolesAccessForLoggedInUser([UNIT_ADD_ROLE, ORG_ADMIN_ROLE]) &&
            (isSystemField ? (
              <Tooltip
                content="System Field cannot be edited"
                position="bottom-left"
              >
                <img
                  src={PencilOutline}
                  alt="Edit"
                  className="table-menu-icon"
                />{" "}
                Edit
              </Tooltip>
            ) : (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  onEditProduct?.(productLineItem);
                  setPopoverOpenRow(null);
                }}
              >
                <img src={Pencil} alt="Edit" className="table-menu-icon" /> Edit
              </div>
            ))}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDeleteProduct?.(productLineItem);
              setPopoverOpenRow(null);
            }}
          >
            <img src={Delete} alt="Delete" className="table-menu-icon" /> Delete
          </div>
        </TableActionsPopoverMenu>
      </div>
    );
  };
  // This useEffect updates the row heights state
  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [productLineItem]);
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
      key={productLineItem.unitId}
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
      onClick={() => handleRowClick(productLineItem)}
      className={isRowActive(index) ? "hovered" : ""}
      ref={(el) => (rowRefs.current[index] = el)}
    >
      <td className="dashboard-table-cell"></td>
      <td className="dashboard-table-cell">{productLineItem.mrp}</td>
      <td className="dashboard-table-cell">{productLineItem.quantity}</td>
      <td className="dashboard-table-cell">{productLineItem.ratePerItem}</td>
      <td className="dashboard-table-cell">{productLineItem.taxInclusive ? "Yes" : "No"}</td>
      <td className="dashboard-table-cell">{productLineItem.discountAmount}</td>
      <td className="dashboard-table-cell">
        {productLineItem.discountPercentage}
      </td>
      <td className="dashboard-table-cell barCodeButton">
        <img onClick={onBarCodeClick} src={GridFilled} />
      </td>
      <div
        className={`menu-option ${isRowActive(index) ? "visible" : ""}`}
        style={{ height: rowHeights[index] }}
      >
        {renderActionIcons(productLineItem)}
      </div>
    </tr>
  );
};
export default ProductInvoiceListTableRow;