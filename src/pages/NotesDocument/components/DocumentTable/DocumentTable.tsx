"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./DocumentTable.module.css";
import DocumentTableRow from "./DocumentTableRow/DocumentTableRow";
import { documentData } from "../../utilities/model/notes-document.model";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable";
import {sort, sortDownArrow, sortUpArrow} from "../../../../shared/utilities/assets/shared.assets.ts";
import { SortOrder } from "../../../../core/utilities/enums/core.enum.ts";

interface DocumentTableProps {
  data: documentData[];
  onRowClick?: (rowData: documentData) => void;
  onDeleteDocument?: (rowData: documentData) => void;
  onEditDocument?: (rowData: documentData) => void;
  onViewDocument?: (rowData: documentData) => void;
  setSortBy?: (sort: string) => void;
    onSortChange?: (sort: string) => void;

  // onDownload?: (rowData: documentData) => void;
}

const DocumentTable = ({
  data,
  onRowClick,
  onDeleteDocument,
  onEditDocument,
  onViewDocument,
                         setSortBy,
                           onSortChange,
  // onDownload,
}: DocumentTableProps) => {
  const tableHeaders = ["User Name", "Document Name","Description","Document","Created At", "Updated At"];
  // const [documents, setDocuments] = useState(data);
  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const [checked, setChecked] = useState<{ sort: string }>({sort: SortOrder.DESC});
    const [checkedOnUpdatedAt, setCheckedOnUpdatedAt] = useState<{ sort: string }>({sort: SortOrder.DESC});
    const [checkedDocName, setCheckedDocName] = useState<{ sort: string }>({sort: SortOrder.DESC});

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

    const handleSortClickOnDocName = () =>
        handleSort("documentName", setCheckedDocName, checkedDocName);



    return (
    <div id='table-wrapper' className={styles.tableSection}>
      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              {tableHeaders.map((header) => (
                  <th key={header}>
                      <div  className={header === "Document Name" || header === "Created At" || header === "Updated At"  ? styles.updatedAtCenter:''}>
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
                          )}{header === "Document Name" && (
                              <button className="icon-button" onClick={handleSortClickOnDocName}>
                                  <img
                                      src={checkedDocName.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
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
            { data && data.length > 0 ? 
            
            data.map((documentData, index) => (
              <DocumentTableRow
                key={index}
                documentData={documentData}
                index={index}
                rowRefs={rowRefs}
                rowHeights={rowHeights}
                onDeleteDocument={onDeleteDocument}
                onEditDocument={onEditDocument}
                onViewDocument={onViewDocument}
                // onDownload={onDownload}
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

export default DocumentTable;