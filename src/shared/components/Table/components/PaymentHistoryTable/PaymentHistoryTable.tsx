"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./PaymentHistoryTable.module.css";
import CheckboxButton from "../../../CheckBox/CheckBox";
import PaymentHistoryRow from "./PaymentHistoryRow/PaymentHistoryRow";
import EmptyTable from "../../../EmptyTable/EmptyTable";
import { PopupFormModal } from "../../../Popups/Popups";

interface PaymentHistoryTableProps {
  data: {
    Important: boolean;
    TransactionID: string;
    Amount: number;
    PaymentMethod: string;
    Date: string;
    Status: string;
    Image?: string;
  }[];
  onRowClick?: (rowData: {
    Important: boolean;
    TransactionID: string;
    Amount: number;
    PaymentMethod: string;
    Date: string;
    Status: string;
    Image?: string;
  }) => void;
  onDelete?: (rowData: {
    Important: boolean;
    TransactionID: string;
    Amount: number;
    PaymentMethod: string;
    Date: string;
    Status: string;
    Image?: string;
  }) => void;
  onEdit?: (rowData: {
    Important: boolean;
    TransactionID: string;
    Amount: number;
    PaymentMethod: string;
    Date: string;
    Status: string;
    Image?: string;
  }) => void;
  onView?: (rowData: {
    Important: boolean;
    TransactionID: string;
    Amount: number;
    PaymentMethod: string;
    Date: string;
    Status: string;
    Image?: string;
  }) => void;
  onRefresh?: (rowData: {
    Important: boolean;
    TransactionID: string;
    Amount: number;
    PaymentMethod: string;
    Date: string;
    Status: string;
    Image?: string;
  }) => void;
}

const PaymentHistoryTable = ({
  data,
  onRowClick,
  onDelete,
  onEdit,
  onView,
  onRefresh,
}: PaymentHistoryTableProps) => {
  const tableHeaders = [
    "Select All",
    "Transaction ID",
    "Amount",
    "Payment Method",
    "Date",
    "Status",
    "",
  ];
  const [customers, setCustomers] = useState(data);
  const [modalType, setModalType] = useState<"accept" | "reject" | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const [selectedCustomers, setSelectedCustomers] = useState<string[]>([]);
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

  const toggleSelectAll = () => {
    if (selectedCustomers.length === data.length) {
      setSelectedCustomers([]);
    } else {
      setSelectedCustomers(data.map((item) => item.TransactionID));
    }
  };


  return (
    <div className={styles.tableSection}>
      <PopupFormModal
        title={modalType === "accept" ? "Approve Payment" : "Reject Payment"}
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
                <th key={index} className={index === 0 ? styles.checkboxColumn : ""}>
                  {header === "Select All" ? (
                    <CheckboxButton
                      label="Select All"
                      value="all"
                      name="selectAll"
                      checked={selectedCustomers.length === data.length}
                      onChange={toggleSelectAll}
                    />
                  ) : header ? header : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {
            customers && customers.length > 0 ? 
            customers.map((customer, index) => (
              <PaymentHistoryRow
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
                selectedCustomers={selectedCustomers}
                setSelectedCustomers={setSelectedCustomers}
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

export default PaymentHistoryTable;