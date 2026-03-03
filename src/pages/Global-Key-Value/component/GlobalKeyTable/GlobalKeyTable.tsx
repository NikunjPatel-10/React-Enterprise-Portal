"use client";

import { useEffect, useState } from "react";
import styles from "./GlobalKeyTable.module.css";
import { Delete } from "../../../../shared/utilities/assets/shared.assets";
import EmptyTable from "../../../../shared/components/EmptyTable/EmptyTable";

interface SimpleTableProps {
  data: Record<string, string | number | boolean>[];
  onRowClick?: (rowData: Record<string, string | number | boolean>) => void;
  // onDelete?: (rowData: Record<string, string | number | boolean>) => void;
}

const GlobalKeyTable = ({ data, onRowClick,  }: SimpleTableProps) => {
  const [tableData, setTableData] = useState(data);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);

  useEffect(() => {
    setTableData(data);
  }, [data]);



  const headers = ["keyId", "value"];

  const handleRowClick = (
    rowData: Record<string, string | number | boolean>
  ) => {
    console.log("Row clicked:", rowData);
    if (onRowClick) {
      onRowClick(rowData);
    }
  };

  const handleDelete = async(
    rowData: Record<string, string | number | boolean>,
    index: number
  ) => {
    console.log("rowData", rowData)
    // if (onDelete) {
    //   onDelete(rowData);
    const deletekeyMasterPayload = {
      keyStoreMasterId:rowData.id
    }
// await deleteKeyMaster(deletekeyMasterPayload)
    // }
    setTableData((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className={styles.tableSection}>
      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header} className={styles.header}>
                  {header
                    .replace(/([A-Z])/g, " $1")
                    .replace(/^./, (str) => str.toUpperCase())}
                </th>
              ))}
              {/* <th className={styles.header}>Actions</th> */}
            </tr>
          </thead>
          <tbody>

            {
            tableData && tableData.length > 0 ? 

            tableData.map((row, index) => {
              return (
                <tr
                  key={index}
                  onMouseEnter={() => setHoveredRow(index)}
                  onMouseLeave={() => setHoveredRow(null)}
                  onClick={() => handleRowClick(row)}
                  className={hoveredRow === index ? styles.hovered : ""}
                >
                  {headers.map((header) => {
                    return (
                      <td key={header} className={styles.tableCell}>
                        {row[header]}
                      </td>
                    );
                  })}
                  <td className={styles.tableCell}>
                    <div
                      className={`${styles.menuOption} ${
                        hoveredRow === index ? styles.visible : ""
                      }`}
                    >
                      <button
                        className={styles.menuButton}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(row, index);
                        }}
                      >
                        <img
                          src={Delete}
                          alt="Delete"
                          className={styles.tableMenuIcon}
                        />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
             
            : 
             <tr>
            <td colSpan={headers.length} className="noData">
            <EmptyTable/>
            </td>
          </tr>
            
            }


          </tbody>
        </table>
      </div>
    </div>
  );
};

export default GlobalKeyTable;
