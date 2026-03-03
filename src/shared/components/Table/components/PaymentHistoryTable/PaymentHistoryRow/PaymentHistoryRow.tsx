"use client";

import { useState } from "react";
import styles from "./PaymentHistoryRow.module.css";
import PopoverMenu from "../../../../../../shared/components/Popover/Popover";
import {
  AddDocument,
  CheckedBox,
  Delete,
  Download, edit,
  Eye,
  MenuTable,
  Pencil,
  RefreshCircle,
  StarFilled,
  StarOutline
} from "../../../../../utilities/assets/shared.assets";
import StatusTag from "../../../../StatusTag/StatusTag";
import CheckboxButton from "../../../../CheckBox/CheckBox";
import Button from "../../../../Buttons/Button";
import { CheckRolesAccessForLoggedInUser, DOCUMENT_ADD_ROLE, NOTE_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../../../core/components/routes/RoleConstants";


interface PaymentHistoryRowProps {
  customer: {
    Important: boolean;
    TransactionID: string;
    Amount: number;
    PaymentMethod: string;
    Date: string;
    Status: string;
    Image?: string;
  };
  index: number;
  rowRefs: React.MutableRefObject<(HTMLTableRowElement | null)[]>;
  rowHeights: number[];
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
  onModalOpen: (type: "accept" | "reject") => void;
  setCustomers: React.Dispatch<
    React.SetStateAction<
      {
        Important: boolean;
        TransactionID: string;
        Amount: number;
        PaymentMethod: string;
        Date: string;
        Status: string;
        Image?: string;
      }[]
    >
  >;
  popoverOpenRow: number | null;
  setPopoverOpenRow: React.Dispatch<React.SetStateAction<number | null>>;
  selectedCustomers: string[];
  setSelectedCustomers: React.Dispatch<React.SetStateAction<string[]>>;
}

const PaymentHistoryRow = ({
  customer,
  index,
  rowRefs,
  rowHeights,
  onRowClick,
  onDelete,
  onEdit,
  onView,
  onRefresh,
  onModalOpen,
  setCustomers,
  popoverOpenRow,
  setPopoverOpenRow,
  selectedCustomers,
  setSelectedCustomers,
}: PaymentHistoryRowProps) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);

  const toggleStar = () => {
    const updatedCustomers = [...rowRefs.current.map((_, i) => ({
      ...rowRefs.current[i]?.dataset.customer
        ? JSON.parse(rowRefs.current[i]?.dataset.customer)
        : customer,
    }))];
    updatedCustomers[index].Important = !updatedCustomers[index].Important;
    setCustomers(updatedCustomers);
  };

  const toggleSelection = (value: string) => {
    setSelectedCustomers((prev) =>
      prev.includes(value)
        ? prev.filter((id) => id !== value)
        : [...prev, value]
    );
  };

  const renderActionIcons = () => {
    return (
      <>
        <PopoverMenu
          position="left"
          index={index}
          onOpenChange={(isOpen: boolean, id: number) => {
            setPopoverOpenRow(isOpen ? id : null);
            if (isOpen) {
              setHoveredRow(null);
            }
          }}
          trigger={
            <button className={styles.menuButton}>
              <img
                src={RefreshCircle}
                alt="More"
                className={styles.tableMenuIcon}
              />
            </button>
          }
        >
          <div
            onClick={(e) => {
              e.stopPropagation();
              onModalOpen("accept");
            }}
          >
            <img src={CheckedBox} alt="Accept" className={styles.tableMenuIcon} /> Accept
          </div>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onModalOpen("reject");
            }}
          >
            <img src={Delete} alt="Reject" className={styles.tableMenuIcon} /> Reject
          </div>
        </PopoverMenu>
        <PopoverMenu
          position="left"
          index={index + 1000}
          onOpenChange={(isOpen: boolean, id: number) => {
            setPopoverOpenRow(isOpen ? id : null);
            if (isOpen) {
              setHoveredRow(null);
            }
          }}
          trigger={
            <button className={styles.menuButton}>
              <img src={MenuTable} alt="More" className={styles.tableMenuIcon} />
            </button>
          }
        >
          <div
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.(customer);
            }}
          >
            <img src={Pencil} alt="Edit" className={styles.tableMenuIcon} /> Edit
          </div>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onView?.(customer);
            }}
          >
            <img src={Eye} alt="View" className={styles.tableMenuIcon} /> View
          </div>
          {
            CheckRolesAccessForLoggedInUser([
              NOTE_ADD_ROLE,
              ORG_ADMIN_ROLE,
            ]) &&
            <div
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(customer);
              }}
            >
              <img src={edit} alt="Add Notes" className={styles.tableMenuIcon} /> Add Notes
            </div>
          }
          {
            CheckRolesAccessForLoggedInUser([
              DOCUMENT_ADD_ROLE,
              ORG_ADMIN_ROLE,
            ]) &&
            <div
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(customer);
              }}
            >
              <img src={AddDocument} alt="Add Document" className={styles.tableMenuIcon} /> Add Document
            </div>
          }
        </PopoverMenu>
      </>
    );
  };

  const handleRowClick = () => {
    if (onRowClick) {
      onRowClick(customer);
    }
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
      onClick={handleRowClick}
      className={isRowActive() ? styles.hovered : ""}
      data-customer={JSON.stringify(customer)}
    >
      <td className={styles.checkboxColumn}>
        <CheckboxButton
          label={selectedCustomers.includes(customer.TransactionID) ? <img src={StarFilled} alt="Starred" /> : <img src={StarOutline} alt="Starred" />}
          value={customer.TransactionID}
          name="transactions"
          checked={selectedCustomers.includes(customer.TransactionID)}
          onChange={toggleSelection}
        />
      </td>
      <td className={styles.dashboardTableCell}>{customer.TransactionID}</td>
      <td className={styles.dashboardTableCell}>{customer.Amount}</td>
      <td className={styles.dashboardTableCell}>{customer.PaymentMethod}</td>
      <td className={styles.dashboardTableCell}>{customer.Date}</td>
      <td className={styles.dashboardTableCell}>
        <StatusTag status={customer.Status} />

      </td>
      <td className={styles.downloadColumn}>
        <Button variant="tertiary" >Download Receipt <img src={Download} /></Button>
      </td>
      {/* <div
        className={`${styles.menuOption} ${isRowActive() ? styles.visible : ""}`}
        style={{ height: rowHeights[index] || "100%" }}
      >

      </div> */}
    </tr>
  );
};

export default PaymentHistoryRow;