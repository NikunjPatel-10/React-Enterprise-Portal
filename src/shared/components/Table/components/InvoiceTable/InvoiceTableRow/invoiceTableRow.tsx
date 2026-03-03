"use client";

import { useState } from "react";
import styles from "./InvoiceTableRow.module.css";

import {  Download, StarFilled, StarOutline } from "../../../../../utilities/assets/shared.assets";
import StatusTag from "../../../../StatusTag/StatusTag";

import CheckboxButton from "../../../../CheckBox/CheckBox";
import Button from "../../../../Buttons/Button";

interface InvoiceRowProps {
  invoice: {
    Important: boolean;
    InvoiceID: string;
    Amount: number;
    PeriodCovered: string;
    InvoiceDate: string;
    Status: string;
  };
  index: number;
  rowRefs: React.MutableRefObject<(HTMLTableRowElement | null)[]>;
  rowHeights: number[];
  
  setInvoices: React.Dispatch<
    React.SetStateAction<
      {
        Important: boolean;
        InvoiceID: string;
        Amount: number;
        PeriodCovered: string;
        InvoiceDate: string;
        Status: string;
      }[]
    >
  >;
  popoverOpenRow: number | null;
  setPopoverOpenRow: React.Dispatch<React.SetStateAction<number | null>>;
  selectedInvoices: string[];
  setSelectedInvoices: React.Dispatch<React.SetStateAction<string[]>>;
}

const InvoiceRow = ({
  invoice,
  index,
  rowRefs,
  popoverOpenRow,
  selectedInvoices,
  setSelectedInvoices,
}: InvoiceRowProps) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);

//   const toggleStar = () => {
//     const updatedInvoices = [...rowRefs.current.map((_, i) => ({
//       ...rowRefs.current[i]?.dataset.invoice
//         ? JSON.parse(rowRefs.current[i]?.dataset.invoice)
//         : invoice,
//     }))];
//     updatedInvoices[index].Important = !updatedInvoices[index].Important;
//     setInvoices(updatedInvoices);
//   };

  const toggleSelection = (value: string) => {
    setSelectedInvoices((prev) =>
      prev.includes(value)
        ? prev.filter((id) => id !== value)
        : [...prev, value]
    );
  };


  const isRowActive = () => {
    return hoveredRow === index || popoverOpenRow === index || popoverOpenRow === index + 1000;
  };

  return (
    <tr
      ref={(el) => (rowRefs.current[index] = el)}
      onMouseEnter={(e) => {
        e.stopPropagation();
        if (popoverOpenRow === null) {
          setHoveredRow(index);
        }
      }}
      onMouseLeave={(e) => {
        e.stopPropagation();
        if (popoverOpenRow === null) {
          setHoveredRow(null);
        }
      }}
      className={isRowActive() ? styles.hovered : ""}
      data-invoice={JSON.stringify(invoice)}
    >
      <td className={styles.checkboxColumn}>
        <CheckboxButton
         label= { selectedInvoices.includes(invoice.InvoiceID) ? <img src={StarFilled} alt="Starred" /> : <img src={StarOutline} alt="Starred" />  }
          value={invoice.InvoiceID}
          name="invoices"
          checked={selectedInvoices.includes(invoice.InvoiceID)}
          onChange={toggleSelection}
        />
      </td>
      <td className={styles.dashboardTableCell}>{invoice.InvoiceID}</td>
      <td className={styles.dashboardTableCell}>{`₹${invoice.Amount}`}</td>
      <td className={styles.dashboardTableCell}>{invoice.PeriodCovered}</td>
      <td className={styles.dashboardTableCell}>{invoice.InvoiceDate}</td>
      <td className={styles.dashboardTableCell}>
        <StatusTag status={invoice.Status} />
      </td>
      <td className={styles.downloadColumn}>
        <Button variant="tertiary">Download Invoice <img src={Download} /></Button>
      </td>
    </tr>
  );
};

export default InvoiceRow;