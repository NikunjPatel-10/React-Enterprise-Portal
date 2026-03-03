import { useEffect, useRef, useState } from "react";
import styles from "../../../../shared/components/Table/components/CustomerTable/CustomerTable.module.css";
import SystemUserTableRow from "./SystemUserTableRow.tsx";
import { SystemUserData } from "../../models/system-user.model.ts";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable.tsx";
import {SortOrder} from "../../../../core/utilities/enums/core.enum.ts";
import {sortDownArrow, sortUpArrow} from "../../../../shared/utilities/assets/shared.assets.ts";

interface BranchTableProps {
  data: SystemUserData[];
  onRowClick?: (rowData: { customerName: string; email: string; phone: string; status: string; important: boolean }) => void;
  onEdit?: () => void;
  onView?: () => void;
  onRefreshApi?: () => void;
  setSortBy?: (sort: string) => void;
  onSortChange?: (sort: string) => void;
}

const BranchTableView = ({
  data,
  onRowClick,
  onRefreshApi,
                           onSortChange,
                           setSortBy,
}: BranchTableProps) => {
  const tableHeaders = [
    "",
    "Name",
    "Email",
    "Mobile No.",
    "Department Name",
    "Designation Name",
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
      handleSort("displayName", setCheckedName, checkedName);


  return (
    <div id="table-wrapper" className={styles.tableSection}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              {tableHeaders.map((header, index) => (
                <th
                  key={index}
                >
                  <div className={header === "Created At" || header === "Updated At" || header === "Name" ? "updatedAt-sort" :index === 0 ? styles.starColumn :''}>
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
                  )} {header === "Name" && (
                      <button className="icon-button" onClick={handleSortClickOnName}>
                        <img
                            src={checkedName.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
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
              data.map((branch, index) => (
                <SystemUserTableRow
                  key={index}
                  customer={branch}
                  index={index}
                  rowRefs={rowRefs}
                  rowHeights={rowHeights}
                  onRowClick={onRowClick}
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
   
    </div>
  );
};

export default BranchTableView;
