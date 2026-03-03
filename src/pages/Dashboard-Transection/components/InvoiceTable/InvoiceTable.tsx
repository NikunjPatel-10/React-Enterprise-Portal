import { useEffect, useRef, useState } from "react";
import { sort, sortDownArrow, sortUpArrow } from "../../../../shared/utilities/assets/shared.assets.ts";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable.tsx";
import InvoiceTableRow from "./InvoiceTableRow/InvoiceTableRow.tsx";
import { IInvoice } from "../../models/invoiceList.model.ts";
import { SortOrder } from "../../../../core/utilities/enums/core.enum.ts";
import './InvoiceTable.css'

interface InvoiceTableProps {
  data: IInvoice[];
  onRowClick?: (rowData: IInvoice) => void;
  onEdit?: () => void;
  onView?: () => void;
  onRefreshApi?: () => void;
  onSortChange?: (sort: string) => void;
  onSortBranchChange?: (sort: string) => void;
  setSortBy?: (sort: string) => void;
}

const InvoiceTable = ({
  data,
  onRowClick,
  onEdit,
  onView,
  onSortChange,
  onSortBranchChange,
  setSortBy,
  onRefreshApi,
}: InvoiceTableProps) => {
  // Headers based on simplified table interface
  const tableHeaders = [
   "",
    "Invoice Name",
    "Invoice Code",
    "Type Of Supply",
    "Status",
    "Active",
    "Costing Method",
    "Standard Cost",
    "Batch Required",
    "Expiry Reminder (Days)",
  ];

  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });

   useEffect(() => {
   if (!rowRefs.current.length) return;
 
   const observer = new ResizeObserver(() => {
     const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
     console.log("new height check", newHeights);
 
     setRowHeights(newHeights);
   });
 
   // Observe each table row
   rowRefs.current.forEach((row) => {
     if (row) observer.observe(row);
   });
 
   // Cleanup observer when component unmounts or rows change
   return () => {
     observer.disconnect();
   };
 }, [data]);


  const handleSortClick = () => {
    onSortChange?.(checked.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC);
    setSortBy?.("productName");
    setChecked((prev) => ({
      ...prev,
      sort: prev.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC,
    }));
  };
  return (
    <div id="table-wrapper" className="product-table-section">
      {/* <div className="table-container"> */}
        <table className="data-table">
          <thead>
            <tr>
              {tableHeaders.map((header) => (
                <th
                  key={header}
                  className={header === "Invoice Name" ? "updatedAt-sort" : ""}
                >
                  {header}
                  {header === "Invoice Name" && (
                    <button className="icon-button" onClick={handleSortClick}>
                      <img
                        src={
                          checked.sort === SortOrder.ASC
                            ? sortUpArrow
                            : sortDownArrow
                        }
                        alt={
                          checked.sort === SortOrder.ASC
                            ? "Sort Ascending"
                            : "Sort Descending"
                        }
                        height={25}
                      />
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data && data.length > 0 ? (
              data.map((product, index) => (
                <InvoiceTableRow
                  key={index}
                  product={product}
                  index={index}
                  rowRefs={rowRefs}
                  rowHeights={rowHeights}
                  onRowClick={onRowClick}
                  onEdit={onEdit}
                  onView={onView}
                  setInvoices={data}
                  popoverOpenRow={popoverOpenRow}
                  setPopoverOpenRow={setPopoverOpenRow}
                  onRefreshApi={onRefreshApi}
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
      {/* </div> */}
    </div>
  );
};

export default InvoiceTable;
