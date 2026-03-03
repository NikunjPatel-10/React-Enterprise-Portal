"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./InvoiceTable.module.css";
import CheckboxButton from "../../../CheckBox/CheckBox";
import InvoiceRow from "./InvoiceTableRow/invoiceTableRow";
import EmptyTable from "../../../EmptyTable/EmptyTable";

interface InvoiceTableProps {
  data: {
    Important: boolean;
    InvoiceID: string;
    Amount: number;
    PeriodCovered: string;
    InvoiceDate: string;
    Status: string;
  }[];
  onRowClick?: (rowData: {
    Important: boolean;
    InvoiceID: string;
    Amount: number;
    PeriodCovered: string;
    InvoiceDate: string;
    Status: string;
  }) => void;
  onDelete?: (rowData: {
    Important: boolean;
    InvoiceID: string;
    Amount: number;
    PeriodCovered: string;
    InvoiceDate: string;
    Status: string;
  }) => void;
  onEdit?: (rowData: {
    Important: boolean;
    InvoiceID: string;
    Amount: number;
    PeriodCovered: string;
    InvoiceDate: string;
    Status: string;
  }) => void;
  onView?: (rowData: {
    Important: boolean;
    InvoiceID: string;
    Amount: number;
    PeriodCovered: string;
    InvoiceDate: string;
    Status: string;
  }) => void;
  onRefresh?: (rowData: {
    Important: boolean;
    InvoiceID: string;
    Amount: number;
    PeriodCovered: string;
    InvoiceDate: string;
    Status: string;
  }) => void;
}

const InvoiceTable = ({
  data,
}: InvoiceTableProps) => {
  const tableHeaders = [
    "Select all",
    "Invoice ID",
    "Amount",
    "Period Covered",
    "Invoice Date",
    "Status",
    "",
  ];
  const [invoices, setInvoices] = useState(data);
  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const [rowHeights, setRowHeights] = useState<number[]>([]);

  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [invoices]);



  const toggleSelectAll = () => {
    if (selectedInvoices.length === data.length) {
      setSelectedInvoices([]);
    } else {
      setSelectedInvoices(data.map((item) => item.InvoiceID));
    }
  };


  return (
    <div className={styles.tableSection}>
      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              {tableHeaders.map((header, index) => (
                <th key={index} className={index === 0 ? styles.checkboxColumn : ""}>
                  {header === "Select all" ? (
                    <CheckboxButton
                      label="Select all"
                      value="all"
                      name="selectAll"
                      checked={selectedInvoices.length === data.length}
                      onChange={toggleSelectAll}
                    />
                  ) : header ? header : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {
            invoices && invoices.length > 0 ? 
            invoices.map((invoice, index) => (
              <InvoiceRow
                key={index}
                invoice={invoice}
                index={index}
                rowRefs={rowRefs}
                rowHeights={rowHeights}
                setInvoices={setInvoices}
                popoverOpenRow={popoverOpenRow}
                setPopoverOpenRow={setPopoverOpenRow}
                selectedInvoices={selectedInvoices}
                setSelectedInvoices={setSelectedInvoices}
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

export default InvoiceTable;