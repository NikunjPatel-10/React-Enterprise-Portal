import React, { useEffect, useRef, useState } from "react";

import "./BillsTable.css";
import BillsTableSelectInput from "../../../../../shared/components/BillsTableSelectInput/BillsTableSelectInput";
import { Delete } from "../../../../../shared/utilities/assets/shared.assets";
import styles
  from "../../../../Dashboard-Product/components/ProductsTable/ProductsTableRow/ProductsTableRow.module.css";
import moment from "moment";

// Types
export interface TableHeader {
  key: string;
  label: string;
  type?: "text" | "number" | "select" | "date";
  options?: { label: string; value: string }[];
  width?: string;
  align?: "left" | "center" | "right";
}

export interface TableRow {
  clientId: string;
  billId?: string;
  date?: string;
  billNumber?: string;
  bookType?: string;
  amount?: number;
  pendingAmount?: number;
  description?: string;
}

interface BillsEditableTableRowProps {
  index: number;
  row: TableRow;
  headers: TableHeader[];
  isFirstEditable: (colIdx: number) => boolean;
  errorType: (clientId: string, key: string) => "required" | "duplicate" | null;
  onChange: (clientId: string, key: string, value: any) => void;
  onKeyNav: (e: React.KeyboardEvent<HTMLElement>) => void;
  rowRef?: (el: HTMLTableRowElement | null) => void;
  onDelete?: (clientId: string) => void;
}

const BillsEditableTableRow: React.FC<BillsEditableTableRowProps> = ({
  index,
  row,
  headers,
  isFirstEditable,
  errorType,
  onChange,
  onKeyNav,
  rowRef,
  onDelete,
}) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [rowHeight, setRowHeight] = useState<number>(0);
  const rowElementRef = useRef<HTMLTableRowElement>(null);
const formatCurrency = (value: number | string | undefined | null): string => {
  const num = typeof value === 'string' ? parseFloat(value) : (value ?? 0);
  return isNaN(num) ? "0.00" : num.toFixed(2);
};
  // Measure row height for delete button
  useEffect(() => {
    if (rowElementRef.current) {
      setRowHeight(rowElementRef.current.offsetHeight);
    }
  }, [row, headers]);

  const isRowHovered = hoveredRow === index;

  return (
    <tr
      ref={(el) => {
        rowElementRef.current = el;
        rowRef?.(el);
      }}
      onMouseEnter={() => setHoveredRow(index)}
      onMouseLeave={() => setHoveredRow(null)}
      className={isRowHovered ? "hovered" : ""}
    >
      {/* Data Cells */}
      {headers.map((h, colIdx) => {
        const cellError = errorType(row.clientId, h.key);
        const isFirstCell = isFirstEditable(colIdx);
        const alignStyle: React.CSSProperties = {
          width: h.width,
          textAlign: h.align ?? "left",
        };

        // Special: Amount Field (2 decimals + no scroll)
        if (h.key === "amount") {
          return (
            <td
              key={h.key}
              style={alignStyle}
              className={`table-cell ${cellError ? "error-required" : ""}`}
            >
              <div className="table-cell-input-wrapper">
                <input
                style={alignStyle}
                  type="number"
                  step="0.01"
                  min="0"
                  value={row.amount ?? ""}
                  placeholder="0.00"
                  className="table-input amount-input"
                  data-first-cell={isFirstCell ? "true" : undefined}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "" || /^\d*\.?\d{0,2}$/.test(value)) {
                      onChange(row.clientId, "amount", value);
                    }
                  }}
                  onBlur={() => {
                    const num = parseFloat(row.amount as string);
                    if (!isNaN(num) && num >= 0) {
                      onChange(row.clientId, "amount", num.toFixed(2));
                    }
                  }}
                  onWheel={(e) => e.currentTarget.blur()}
                  onKeyDown={(e) => {
                    if (["ArrowUp", "ArrowDown"].includes(e.key)) {
                      e.preventDefault();
                    }
                    onKeyNav(e);
                  }}
                  onFocus={(e) => e.target.select()}
                />
              </div>
            </td>
          );
        }

        if (h.key === "createdAt") {
          return (
              <td
                  key={h.key}
                  style={alignStyle}
                  className={`table-cell ${cellError ? "error-required" : ""}`}
              >
                <td className={styles.dashboardTableCell}>
                  <div>
                    <div>{moment(row?.createdAt).format("DD MMM YYYY")}</div>
                    <div>{moment(row.createdAt).format("hh:mm A")}</div>
                  </div>
                </td>
              </td>
          );
        }
        if (h.key === "updatedAt") {
          return (
              <td
                  key={h.key}
                  style={alignStyle}
                  className={`table-cell ${cellError ? "error-required" : ""}`}
              >
                <td className={styles.dashboardTableCell}>
                  <div>
                    <div>{moment(row?.updatedAt).format("DD MMM YYYY")}</div>
                    <div>{moment(row?.updatedAt).format("hh:mm A")}</div>
                  </div>
                </td>
              </td>
          );
        }

        // Default Input
        return (
          <td
            key={h.key}
            style={alignStyle}
            className={`table-cell ${
              cellError === "required"
                ? "error-required"
                : cellError === "duplicate"
                ? "error-duplicate"
                : ""
            }`}
          >
            <div className="table-cell-input-wrapper">
              {h.type === "select" ? (
                <div className="custom-select-wrapper">
                  <BillsTableSelectInput
                    options={h.options ?? []}
                    value={(row as any)[h.key] ?? ""}
                    onChange={(val) => onChange(row.clientId, h.key, val)}
                    onKeyDown={onKeyNav}
                    placeholder={`Select ${h.label}`}
                    dataFirstCell={isFirstCell}
                  />
                </div>
              ) : (
                <input
                  type={h.type === "date" ? "date" : h.type === "number" ? "number" : "text"}
                  step={h.type === "number" ? "0.01" : undefined}
                  value={(row as any)[h.key] ?? ""}
                  onChange={(e) => onChange(row.clientId, h.key, e.target.value)}
                  onKeyDown={onKeyNav}
                  placeholder={h.label}
                  className="table-input"
                  data-first-cell={isFirstCell ? "true" : undefined}
                  style={alignStyle}
                />
              )}
            </div>
          </td>
        );
      })}

      {/* Delete Button (Always visible on hover) */}
      <div
        className={`menu-option ${isRowHovered ? "visible" : ""}`}
        style={{ height: rowHeight ? `${rowHeight}px` : "auto" }}
        onClick={(e) => {
          e.stopPropagation();
          onDelete?.(row.clientId);
        }}
      >
        <img src={Delete} alt="Delete" className="table-menu-icon" />
      </div>
    </tr>
  );
};

export default BillsEditableTableRow;