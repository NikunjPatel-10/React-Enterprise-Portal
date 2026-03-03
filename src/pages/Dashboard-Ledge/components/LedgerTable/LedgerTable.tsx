import { useEffect, useRef, useState } from "react";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable.tsx";
import "./LedgerTable.css";
import { ILedgerAccount } from "../../models/ledger.model.ts";
import LedgerTableRow from "./LedgerTableRow.tsx";
import Loader from "../../../../shared/components/Loader/Loader.tsx";
import {SortOrder} from "../../../../core/utilities/enums/core.enum.ts";
import {sortDownArrow, sortUpArrow} from "../../../../shared/utilities/assets/shared.assets.ts";

interface LedgerTableProps {
    data: ILedgerAccount[];
    onRowClick?: (rowData: { customerName: string; email: string; phone: string; status: string; important: boolean }) => void;
    onRefreshApi?: () => void;
    loading: boolean,
    setSortBy?: (sort: string) => void;
    onSortChange?: (sort: string) => void;

}

const LedgerTableView = ({
                           data,
                           onRowClick,
                           onRefreshApi,
                           loading,
                             onSortChange,
                             setSortBy,
                       }: LedgerTableProps) => {
    const tableHeaders = [
        "",
        "Account Name",
        "Account Code",
        "Opening Balance",
        "Current Balance",
        "Account Type",
        "Active Status",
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
    const [checkedTcsName, setCheckedTcsName] = useState<{ sort: string }>({sort: SortOrder.DESC});
    const [checkedPercentage, setCheckedPercentage] = useState<{ sort: string }>({sort: SortOrder.DESC});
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

    const handleSortClickOnTcsName = () =>
        handleSort("accountCode", setCheckedTcsName, checkedTcsName);


    const handleSortClickOnPercentage = () =>
        handleSort("accountName", setCheckedPercentage, checkedPercentage);



    return (
        <div id="table-wrapper" className="dynamic-table-section">
           
                <table className="data-table">
                    <thead>
                    <tr>
                        {tableHeaders.map((header) => (
                            <th key={header}>
                                <div className={header === "Created At" || header === "Updated At" || header === "Account Name" || header === "Account Code" ? "updatedAt-sort" :''}>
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
                                )} {header === "Account Name" && (
                                    <button className="icon-button" onClick={handleSortClickOnPercentage}>
                                        <img
                                            src={checkedPercentage.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                            height={25}
                                            alt="Sort" />
                                    </button>
                                )} {header === "Account Code" && (
                                    <button className="icon-button" onClick={handleSortClickOnTcsName}>
                                        <img
                                            src={checkedTcsName.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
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
                    {
                    data && data.length > 0 ? 
                    data.map((ledger, index) => (
                        <LedgerTableRow
                            key={index}
                            ledger={ledger}
                            index={index}
                            rowRefs={rowRefs}
                            rowHeights={rowHeights}
                            onRowClick={onRowClick}                  
                            setCustomers={data}
                            popoverOpenRow={popoverOpenRow}
                            setPopoverOpenRow={setPopoverOpenRow}
                            onRefreshApi={onRefreshApi}
                        />
                    ))
                    : 
                     <tr>
                <td colSpan={tableHeaders.length} className="noData">
                  <EmptyTable />
                </td>
              </tr>
                    }
                    </tbody>
                </table>
        </div>
    );
};

export default LedgerTableView;