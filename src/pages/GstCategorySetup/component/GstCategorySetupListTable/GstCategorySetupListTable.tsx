"use client";

import { useEffect, useRef, useState } from "react";
import "./GstCategorySetupListTable.css";
import GstCategorySetupListTableRow from "./GstCategorySetupListTableRow/GstCategorySetupListTableRow.tsx";
import { StockCategory } from "../../utilities/services/gst-category.service.tsx";
import { useNavigate } from "react-router-dom";
import Loader from "../../../../shared/components/Loader/Loader.tsx";
import { sort, sortDownArrow, sortUpArrow } from "../../../../shared/utilities/assets/shared.assets.ts";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable.tsx";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";
import { SortOrder } from "../../../../core/utilities/enums/core.enum.ts";

interface StockCategoryTableProps {
  stockCategories: StockCategory[];
  isLoading: boolean;
  onSortChange?: (sort: string) => void;
  onRowClick?: (rowData: StockCategory) => void;
  onEdit?: (rowData: StockCategory) => void;
  onView?: (rowData: StockCategory) => void;
}

const GstCategorySetupListTable = ({
  stockCategories,
  isLoading,
  onSortChange,
  onRowClick,
  onView,
}: StockCategoryTableProps) => {
  const navigate = useNavigate();

  const tableHeaders = [
    "ID",
    "Category Name",
    "Ledger Acc Required",
    "Status",
    "Description",
    "Created At",
    "Created By",
    "Updated At",
    "Updated By",
  ];
  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
 const [checked, setChecked] = useState<{ sort: string }>({ sort:SortOrder.DESC });

  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [stockCategories]);

 const handleSortClick = () => {
  // Toggle between ASC and DESC
  console.log("clicked", checked.sort);
  const newSort = checked.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC;
  onSortChange(newSort);
  setChecked((prev) => ({ ...prev, sort: newSort }));
};
  return (
    <div id="table-wrapper" className="table-section">

        <table className="data-table">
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
                       src={checked.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                       height={25}
                        alt="Sort" />
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stockCategories && stockCategories.length > 0 ? (
              stockCategories.map((category, index) => (
                <GstCategorySetupListTableRow
                  key={category.id || index}
                  category={category}
                  index={index}
                  rowRefs={rowRefs}
                  rowHeights={rowHeights}
                  onRowClick={onRowClick}
                  onEdit={() => {
                    navigate(ROUTES.UPDATE_GST_CATEGORY_SETUP, {
                      state: {
                        stockCategory: category,
                      },
                    });
                  }}
                   onView={()=>{
                                navigate(ROUTES.VIEW_GST_CATEGORY_SETUP, {
                                    state: {
                                        stockCategory: category
                                    }
                                });
                            }}
                  popoverOpenRow={popoverOpenRow}
                  setPopoverOpenRow={setPopoverOpenRow}
                />
              ))
            ) : (
              <tr>
                <td colSpan={tableHeaders.length} className="noData">
              <EmptyTable/>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      
     
    </div>
  );
};

export default GstCategorySetupListTable;
