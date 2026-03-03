import { useEffect, useRef, useState } from "react";
import { sort, sortDownArrow, sortUpArrow } from "../../../../shared/utilities/assets/shared.assets.ts";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable.tsx";
import ProductTableRow from "./ProductsTableRow/ProductsTableRow.tsx";
import { IProduct } from "../../models/productList.model.ts";
import { SortOrder } from "../../../../core/utilities/enums/core.enum.ts";
import './ProductsTable.css'

interface ProductTableProps {
  data: IProduct[];
  onRowClick?: (rowData: IProduct) => void;
  onEdit?: () => void;
  onView?: () => void;
  onRefreshApi?: () => void;
  onSortChange?: (sort: string) => void;
  setSortBy?: (sort: string) => void;
}

const ProductTable = ({
  data,
  onRowClick,
  onEdit,
  onView,
  onSortChange,
  setSortBy,
  onRefreshApi,
}: ProductTableProps) => {
  // Headers based on simplified table interface
  const tableHeaders = [
   "",
    "Product Name",
    "Product Code",
    "Type Of Supply",
    "Status",
    "Active",
    "Costing Method",
    "Standard Cost",
    "Batch Required",
    "Expiry Reminder (Days)",
      "Created At",
      "Created By",
      "Updated At",
      "Updated By",
  ];

  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const [rowHeights, setRowHeights] = useState<number[]>([]);

    const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });
    const [checkedOnUpdatedAt, setCheckedOnUpdatedAt] = useState<{ sort: string }>({sort: SortOrder.DESC});
    const [checkedName, setCheckedName] = useState<{ sort: string }>({sort: SortOrder.DESC});
    const [checkedPercentage, setCheckedPercentage] = useState<{ sort: string }>({sort: SortOrder.DESC});

   useEffect(() => {
   if (!rowRefs.current.length) return;
 
   const observer = new ResizeObserver(() => {
     const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);

 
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


    const handleSort = (field: string, setter: any, state: any) => {
        const newOrder = state.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC;

        onSortChange?.(newOrder);
        setSortBy?.(field);
        setter({ sort: newOrder });
    };

    const handleSortClick = () =>
        handleSort("createdAt", setChecked, checked);

    const handleSortClickOnUpdatedAt = () =>
        handleSort("updatedAt", setCheckedOnUpdatedAt, checkedOnUpdatedAt);

    const handleSortClickOnName = () =>
        handleSort("productName", setCheckedName, checkedName);


    const handleSortClickOnPercentage = () =>
        handleSort("productCode", setCheckedPercentage, checkedPercentage);


    return (
    <div id="table-wrapper" className="product-table-section">
        <table className="data-table">
          <thead>
            <tr>
              {tableHeaders.map((header) => (
                <th
                  key={header}
                >
                    <div className={header === "Created At" || header === "Updated At" || header === "Product Name" || header === "Product Code" ? "updatedAt-sort" :''}>

                        {header}
                        {header === "Created At" && (
                            <button className="icon-button" onClick={handleSortClick}>
                                <img
                                    src={checked.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                    height={25}
                                    alt="Sort" />
                            </button>
                        )} {header === "Updated At" && (
                        <button className="icon-button" onClick={handleSortClickOnUpdatedAt}>
                            <img
                                src={checkedOnUpdatedAt.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                height={25}
                                alt="Sort" />
                        </button>
                    )} {header === "Product Name" && (
                        <button className="icon-button" onClick={handleSortClickOnName}>
                            <img
                                src={checkedName.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                height={25}
                                alt="Sort" />
                        </button>
                    )} {header === "Product Code" && (
                        <button className="icon-button" onClick={handleSortClickOnPercentage}>
                            <img
                                src={checkedPercentage.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                height={25}
                                alt="Sort" />
                        </button>
                    )}

                    </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data && data.length > 0 ? (
              data.map((product, index) => (
                <ProductTableRow
                  key={index}
                  product={product}
                  index={index}
                  rowRefs={rowRefs}
                  rowHeights={rowHeights}
                  onRowClick={onRowClick}
                  onEdit={onEdit}
                  onView={onView}
                  setProducts={data}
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

export default ProductTable;
