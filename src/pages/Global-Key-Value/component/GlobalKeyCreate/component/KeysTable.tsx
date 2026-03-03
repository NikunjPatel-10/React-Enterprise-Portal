"use client";

import { useState } from "react";
import styles from "./KeysTable.module.css";
import { Delete, Pencil } from "../../../../../shared/utilities/assets/shared.assets";

interface GlobalKeyTableProps {
  data: Record<string, string | number | boolean>[];
  onRowClick?: (rowData: Record<string, string | number | boolean>) => void;
  onDelete?: (rowData: Record<string, string | number | boolean>) => void;
  onEdit?: (rowData: Record<string, string | number | boolean>) => void;
}

const GlobalKeyTable = ({ data, onRowClick, onDelete, onEdit }: GlobalKeyTableProps) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return <div className={styles.tableSection}>No data available</div>;
  }

  const headers = Object.keys(data[0]);

  const handleRowClick = (rowData: Record<string, string | number | boolean>) => {
    console.log("Row clicked:", rowData);
    if (onRowClick) {
      onRowClick(rowData);
    }
  };

  const handleDelete = (
    rowData: Record<string, string | number | boolean>,
    index: number
  ) => {
    console.log("Deleting row:", rowData, "at index:", index);
    if (onDelete) {
      onDelete(rowData);
    }
  };

  const handleEdit = (
    rowData: Record<string, string | number | boolean>,
    index: number
  ) => {
    console.log("Editing row:", rowData, "at index:", index);
    if (onEdit) {
      onEdit(rowData);
    }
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
               <th className={styles.header}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr
                key={index}
                onMouseEnter={() => setHoveredRow(index)}
                onMouseLeave={() => setHoveredRow(null)}
                onClick={() => handleRowClick(row)}
                className={hoveredRow === index ? styles.hovered : ""}
              >
                {headers.map((header) => (
                  <td key={`${header}-${index}`} className={styles.tableCell}>
                    {row[header].toString()}
                  </td>
                ))}
                <td className={styles.tableCell}>
                  <div className={styles.menuOption}>
                    <button
                      className={styles.menuButton}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(row, index);
                      }}
                    >
                      <img src={Pencil} alt="Edit" className={styles.tableMenuIcon} />
                    </button>
                    <button
                      className={styles.menuButton}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(row, index);
                      }}
                    >
                      <img src={Delete} alt="Delete" className={styles.tableMenuIcon} />
                    </button>
                  </div>
                </td>
                
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default GlobalKeyTable;