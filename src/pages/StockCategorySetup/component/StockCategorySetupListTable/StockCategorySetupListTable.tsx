"use client";

import { useEffect, useRef, useState } from "react";
// import styles from "../../../UnitMaster/component/UnitMasterListTable/UnitMasterListTable.module.css";
import "./StockCategorySetupListTable.css";
import StockCategorySetupListTableRow from "./StockCategorySetupListTableRow/StockCategorySetupListTableRow.tsx";
import { StockCategory } from "../../utilities/services/stock-category.service";
import { useNavigate } from "react-router-dom";
import { sort, sortDownArrow, sortUpArrow } from "../../../../shared/utilities/assets/shared.assets.ts";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable.tsx";
import {SortOrder} from "../../../../core/utilities/enums/core.enum.ts";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";

interface StockCategoryTableProps {
  stockCategories: StockCategory[];
  isLoading: boolean;
  onSortChange?: (sort: string) => void;
  setSortBy?: (sort: string) => void;
  onRowClick?: (rowData: StockCategory) => void;
  onEdit?: (rowData: StockCategory) => void;
  onView?: (rowData: StockCategory) => void;
}

const StockCategorySetupListTable = ({
  stockCategories,
  isLoading,
  onSortChange,
  onRowClick,
  onView,
                                       setSortBy,
}: StockCategoryTableProps) => {
  const navigate = useNavigate();

  const tableHeaders = [
    "Category Name",
    "Ledger Acc",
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

  const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });
  const [checkedOnUpdatedAt, setCheckedOnUpdatedAt] = useState<{ sort: string }>({sort: SortOrder.DESC});
  const [checkedName, setCheckedName] = useState<{ sort: string }>({sort: SortOrder.DESC});

  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [stockCategories]);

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
      handleSort("categoryName", setCheckedName, checkedName);



  return (
    <div id="table-wrapper" className="table-section">
 
        <table className="data-table">
          <thead>
            <tr>
              {tableHeaders.map((header) => (
                <th
                  key={header}
                  className={header === "Updated At" || header === "Created At" || header === "Category Name" ? "updatedAt-sort" : ""}
                >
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
                )} {header === "Category Name" && (
                    <button className="icon-button" onClick={handleSortClickOnName}>
                      <img
                          src={checkedName.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                          height={25}
                          alt="Sort" />
                    </button>
                )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stockCategories.length > 0 ? (
              stockCategories.map((category, index) => (
                <StockCategorySetupListTableRow
                  key={index}
                  category={category}
                  index={index}
                  rowRefs={rowRefs}
                  rowHeights={rowHeights}
                  onRowClick={onRowClick}
                  onEdit={() => {
                    navigate(
                      `${ROUTES.UPDATE_STOCK_CATEGORY}?stockCategoryId=${category.categoryId}`);
                  }}
                  onView={() => {
                    navigate(
                      `${ROUTES.VIEW_STOCK_CATEGORY}?stockCategoryId=${category.categoryId}`
                     
                    );
                  }}
                  popoverOpenRow={popoverOpenRow}
                  setPopoverOpenRow={setPopoverOpenRow}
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

    </div>
  );
};

export default StockCategorySetupListTable;
