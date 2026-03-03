
import { useEffect, useRef, useState } from "react";
import {sort, sortDownArrow, sortUpArrow} from "../../../../shared/utilities/assets/shared.assets.ts";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable.tsx";
import JvTableRow from "./JvTableRow/JvTableRow.tsx";
import { CustomerData } from "../../models/Jv.model.ts";
import { SortOrder } from "../../../../core/utilities/enums/core.enum.ts";


interface CustomerTableProps {
    data: CustomerData[];
    onRowClick?: (rowData: { customerName: string; email: string; phone: string; status: string; important: boolean }) => void;
    onEdit?: () => void;
    onView?: () => void;
    onRefreshApi?: () => void;
    onSortChange?: (sort: string) => void;
    onSortBranchChange?: (sort: string) => void;
    setSortBy?: (sort: string) => void;
}


const JvTable = ({
                           data,
                           onRowClick,
                           onEdit,
                           onView,
                             onSortChange,
                             onSortBranchChange,
                             setSortBy,
                             onRefreshApi,
                       }: CustomerTableProps) => {
    const tableHeaders = [
        "",
        "Journal Date",
        "Narration",
        "Amount",
        "Voucher Type",
        "Voucher Number",
        "Status",
        "Is Active",
        "Created At",
        "Created By",
        "Updated At",
        "Updated By",
    ];
    const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
    const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
    const [rowHeights, setRowHeights] = useState<number[]>([]);
        const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });
    const [branchChecked, setBranchChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });
    const [journalDateChecked, setJournalDateChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });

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
        // Toggle between ASC and DESC
        onSortChange(checked.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC);
        setSortBy('createdAt');
        setChecked((prev) => ({ ...prev, sort: prev.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC }));
    };


    const handleBranchCodeSortClick = () => {
        // Toggle between ASC and DESC
        onSortChange(branchChecked.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC);
        setSortBy('updatedAt');
        setBranchChecked((prev) => ({ ...prev, sort: prev.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC }));
    };

    const handleJournalDateSortClick = () => {
        // Toggle between ASC and DESC
        onSortChange(journalDateChecked.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC);
        setSortBy('journalDate');
        setJournalDateChecked((prev) => ({ ...prev, sort: prev.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC }));
    };

    return (
        <div id="table-wrapper" className="dynamic-table-section">
            <div className="dynamic-table-container">
                <table className="data-table">
                    <thead>
                    <tr>
                        {tableHeaders.map((header) => (
                            <th key={header} className={header === "Created At" || header === 'Updated At'|| header === 'Journal Date' ? "updatedAt-sort" :''}>
                                {header}
                                {header === "Created At" && (
                                    <button className="icon-button" onClick={handleSortClick}>
                                        <img 
                                         src={checked.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                         height={25}
                                         alt="Sort" />
                                    </button>
                                )}
                                {header === "Updated At" && (
                                    <button className="icon-button" onClick={handleBranchCodeSortClick}>
                                        <img 
                                        src={branchChecked.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                        height={25}
                                         alt="Sort" />
                                    </button>
                                )}{header === "Journal Date" && (
                                    <button className="icon-button" onClick={handleJournalDateSortClick}>
                                        <img
                                        src={journalDateChecked.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                        height={25}
                                         alt="Sort" />
                                    </button>
                                )}
                            </th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {
                    data && data.length > 0 ? 
                    data.map((jvData, index) => (
                        <JvTableRow
                            key={index}
                            jvData={jvData}
                            index={index}
                            rowRefs={rowRefs}
                            rowHeights={rowHeights}
                            onRowClick={onRowClick}
                            onEdit={onEdit}
                            onView={onView}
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
        </div>
    );
};

export default JvTable;