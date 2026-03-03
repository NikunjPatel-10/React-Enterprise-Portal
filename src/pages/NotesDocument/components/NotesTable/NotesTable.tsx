"use client";

import {useEffect, useRef, useState} from "react";
import styles from "./NotesTable.module.css";
import NotesTableRow from "./NotesTableRow/NotesTableRow";
import {notesData} from "../../utilities/model/notes-document.model";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable";
import {sort, sortDownArrow, sortUpArrow} from "../../../../shared/utilities/assets/shared.assets.ts";
import { SortOrder } from "../../../../core/utilities/enums/core.enum.ts";

interface NotesTableProps {
    data: notesData[];
    onRowClick?: (rowData: { userName: string; dateAdded: string; timeAdded: string; note: string }) => void;
    onDeleteNote?: (rowData: notesData) => void;
    onEditNote?: (rowData: notesData) => void;
    onViewNote?: (rowData: notesData) => void;
    setSortBy?: (sort: string) => void;
    onSortChange?: (sort: string) => void;

}

const NotesTable = ({
                        data,
                        onRowClick,
                        onDeleteNote,
                        onEditNote,
                        onViewNote,
                        setSortBy,
                        onSortChange,

                    }: NotesTableProps) => {
    const tableHeaders = ["User Name", "Note", "Created At", "Updated At"];

    const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
    const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
    const [rowHeights, setRowHeights] = useState<number[]>([]);
    const [checked, setChecked] = useState<{ sort: string }>({sort: SortOrder.DESC});
    const [checkedOnUpdatedAt, setCheckedOnUpdatedAt] = useState<{ sort: string }>({sort: SortOrder.DESC});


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
        onSortChange(checked.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC);
        setSortBy('createdAt');
        setChecked((prev) => ({...prev, sort: prev.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC}));
    };

    const handleSortClickOnUpdatedAt = () => {
        onSortChange(checkedOnUpdatedAt.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC);
        setSortBy('updatedAt');
        setCheckedOnUpdatedAt((prev) => ({...prev, sort: prev.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC}));
    };

    return (
        <div id="table-wrapper" className={styles.tableSection}>
            <div className={styles.tableContainer}>
                <table className={styles.dataTable}>
                    <thead>
                    <tr>
                        {tableHeaders.map((header) => (
                            <th key={header}>
                                <div  className={header === "Created At" || header === "Updated At"  ? styles.updatedAtCenter:''}>
                                    {header}
                                    {header === "Created At" && (
                                        <button className="icon-button" onClick={handleSortClick}>
                                            <img
                                                src={checked.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                                height={25}
                                                alt="Sort"/>
                                        </button>
                                    )}
                                    {header === "Updated At" && (
                                        <button className="icon-button" onClick={handleSortClickOnUpdatedAt}>
                                            <img
                                                src={checkedOnUpdatedAt.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                                                height={25}
                                                alt="Sort"/>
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
                            data.map((note, index) => (
                                <NotesTableRow
                                    key={index}
                                    note={note}
                                    index={index}
                                    rowRefs={rowRefs}
                                    rowHeights={rowHeights}
                                    onRowClick={onRowClick}
                                    onDeleteNote={onDeleteNote}
                                    onEditNote={onEditNote}
                                    onViewNote={onViewNote}
                                    popoverOpenRow={popoverOpenRow}
                                    setPopoverOpenRow={setPopoverOpenRow}
                                />
                            ))
                            :
                            <td colSpan={tableHeaders.length} className="noData">
                                <EmptyTable/>
                            </td>
                    }
                    </tbody>
                </table>
            </div>

        </div>
    );
};

export default NotesTable;