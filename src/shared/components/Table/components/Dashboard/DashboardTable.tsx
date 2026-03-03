"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./DashboardTable.module.css";
import DashboardTableRow from "./DashboardTableRow/DashboardTableRow";
import EmptyTable from "../../../EmptyTable/EmptyTable";
import { PopupFormModal } from "../../../Popups/Popups";

interface DashboardTableProps {
  data: {
    Important: boolean;
    ID: string;
    "Customer/Vendor": string;
    Name: string;
    "Nick Name": string;
    "GST No.": string;
    Location: string;
    "Email ID": string;
    "Contact No.": string;
    Balance: number;
    Status: string;
    "Date & Time": string;
  }[];
  onRowClick?: (rowData: {
    Important: boolean;
    ID: string;
    "Customer/Vendor": string;
    Name: string;
    "Nick Name": string;
    "GST No.": string;
    Location: string;
    "Email ID": string;
    "Contact No.": string;
    Balance: number;
    Status: string;
    "Date & Time": string;
  }) => void;
  onDelete?: (rowData: {
    Important: boolean;
    ID: string;
    "Customer/Vendor": string;
    Name: string;
    "Nick Name": string;
    "GST No.": string;
    Location: string;
    "Email ID": string;
    "Contact No.": string;
    Balance: number;
    Status: string;
    "Date & Time": string;
  }) => void;
  onEdit?: (rowData: {
    Important: boolean;
    ID: string;
    "Customer/Vendor": string;
    Name: string;
    "Nick Name": string;
    "GST No.": string;
    Location: string;
    "Email ID": string;
    "Contact No.": string;
    Balance: number;
    Status: string;
    "Date & Time": string;
  }) => void;
  onView?: (rowData: {
    Important: boolean;
    ID: string;
    "Customer/Vendor": string;
    Name: string;
    "Nick Name": string;
    "GST No.": string;
    Location: string;
    "Email ID": string;
    "Contact No.": string;
    Balance: number;
    Status: string;
    "Date & Time": string;
  }) => void;
  onRefresh?: (rowData: {
    Important: boolean;
    ID: string;
    "Customer/Vendor": string;
    Name: string;
    "Nick Name": string;
    "GST No.": string;
    Location: string;
    "Email ID": string;
    "Contact No.": string;
    Balance: number;
    Status: string;
    "Date & Time": string;
  }) => void;
}

const DashboardTable = ({
  data,
  onRowClick,
  onDelete,
  onEdit,
  onView,
  onRefresh,
}: DashboardTableProps) => {
  const tableHeaders = [
    "",
    "ID",
    "Customer/Vendor",
    "Name",
    "Nick Name",
    "GST No.",
    "Location",
    "Email ID",
    "Contact No.",
    "Balance",
    "Status",
    "Date & Time",
  ];
  const [customers, setCustomers] = useState(data);
  const [modalType, setModalType] = useState<"accept" | "reject" | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const [rowHeights, setRowHeights] = useState<number[]>([]);

  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [customers]);

  const handleModalOpen = (type: "accept" | "reject") => {
    setModalType(type);
    setIsModalOpen(true);
  };

  const handleModalCancel = () => {
    setIsModalOpen(false);
    setModalType(null);
  };

  const handleModalFormSubmit = (reason: string) => {
    console.log(`${modalType?.toUpperCase()} Reason:`, reason);
    setIsModalOpen(false);
    setModalType(null);
  };

  return (
    <div className={styles.tableSection}>
      <PopupFormModal
        title={modalType === "accept" ? "Approve Customer" : "Reject Customer"}
        isActive={isModalOpen}
        onCancel={handleModalCancel}
        onSubmit={handleModalFormSubmit}
        submitText={modalType === "accept" ? "Approve" : "Reject"}
        cancelText="Cancel"
        submitColor={modalType === "accept" ? "#3AA76D" : "#EF4444"}
        cancelColor="#7E22CE"
        maxLength={200}
      />
      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              {tableHeaders.map((header, index) => (
                <th key={index} className={index === 0 ? styles.starColumn : ""}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {
            customers && customers.length > 0 ? 
            customers.map((customer, index) => (
              <DashboardTableRow
                key={index}
                customer={customer}
                index={index}
                rowRefs={rowRefs}
                rowHeights={rowHeights}
                onRowClick={onRowClick}
                onDelete={onDelete}
                onEdit={onEdit}
                onView={onView}
                onRefresh={onRefresh}
                onModalOpen={handleModalOpen}
                setCustomers={setCustomers}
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

export default DashboardTable;