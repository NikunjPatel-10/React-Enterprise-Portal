
import { useLayoutEffect, useRef, useState } from "react";
import './ProductInvoiceListTable.css';
import ProductInvoiceListTableRow from "./ProductInvoiceListTableRow/ProductInvoiceListTableRow";
import { SortOrder } from "../../../../../../core/utilities/enums/core.enum";
import { sortDownArrow, sortUpArrow } from "../../../../../utilities/assets/shared.assets";
import EmptyTable from "../../../../EmptyTable/EmptyTable";
import AddBarCodesPopup from "../../../../../../pages/SalesTransection/components/AddBarCodesPopup/AddBarCodesPopup";
import { useSelector } from "react-redux";
import { ProductLineItem } from "../../../../../../store/ProductLineItemsContext";
import { tableHeaders } from "./utilities/constants/ProductInvoiceList.constant";
interface ProductInvoiceListTableProps {
  onSortChange: (sort: string) => void;
  screenName?: string
  onEditProduct?: (item: ProductLineItem) => void;
  onDeleteProduct?: (item: ProductLineItem) => void;
}
const ProductInvoiceListTable = ({
  onSortChange,
  screenName,
  onEditProduct,
  onDeleteProduct,
}: ProductInvoiceListTableProps) => {
  const productEntries = useSelector((state: any) => state.transactionFormData.productEntries);

  const tableRef = useRef<HTMLTableElement | null>(null);
      const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const [colWidths, setColWidths] = useState<number[]>([]);
  const [checked, setChecked] = useState<{ sort: string }>({
    sort: SortOrder.DESC,
  });
  const [ isBarCodePopupOpen , setIsBarCodePopupOpen ] = useState(false)
  const handleSortClick = () => {
    const newSort =
      checked.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC;
    setChecked({ sort: newSort });
    onSortChange(newSort);
  };
  const footerData = [
    `Total Units: ${productEntries.length}`,
    "",
    "",
    "",
    "",
    ``,
    "",
  ];
  // ✅ Measure actual header cell widths
useLayoutEffect(() => {
  const timer = setTimeout(() => {
    if (!tableRef.current) return;
    const headerCells = tableRef.current.querySelectorAll('thead th');
    const widths = Array.from(headerCells).map(
      (cell) => (cell as HTMLElement).offsetWidth
    );
    setColWidths(widths);
  }, 0); // runs after paint
  return () => clearTimeout(timer);
}, [productEntries]);

console.log("productEntries", productEntries);
  return (
    <div id="table-wrapper" className="table-section">
  
        <table className="data-table" ref={tableRef}>
          <thead>
            <tr>
              {tableHeaders.map((header) => (
                <th
                  key={header}
                  className={header === "Updated At" ? "updatedAt-sort" : ""}
                >
                  {header}
                  {header === "Updated At" && (
                    <button className="icon-button" onClick={handleSortClick}>
                      <img
                        src={
                          checked.sort === SortOrder.ASC
                            ? sortUpArrow
                            : sortDownArrow
                        }
                        alt="sort"
                        height={25}
                      />
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {productEntries && productEntries.length > 0 ? (
              productEntries.map((ProductEntry, index) => (
                <ProductInvoiceListTableRow 
                  key={index} 
                  productLineItem={ProductEntry} 
                  index={index} 
                  onBarCodeClick={()=> {setIsBarCodePopupOpen(true)}} 
                  popoverOpenRow={popoverOpenRow}
                  setPopoverOpenRow={setPopoverOpenRow} 
                  onEditProduct={onEditProduct}
                  onDeleteProduct={onDeleteProduct}
                />
              ))
            ) : (
              <tr>
                <td colSpan={tableHeaders.length} className="noData">
                  <EmptyTable />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      {/* ✅ Sticky footer aligned with real column widths */}
      <div className="table-footer">
        {footerData.map((footerCell, index) => (
          <div
            key={index}
            className="footer-cell"
            style={{ width: `${colWidths[index]}px` }}
          >
            {footerCell}
          </div>
        ))}
      </div>
<AddBarCodesPopup
isOpen={isBarCodePopupOpen}
onClose={()=> {setIsBarCodePopupOpen(false) }}
/>
    </div>
  );
};
export default ProductInvoiceListTable;