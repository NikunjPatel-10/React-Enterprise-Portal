"use client";

import { useState } from "react";
import styles from "./DashboardTableRow.module.css";
import PopoverMenu from "../../../../../../shared/components/Popover/Popover";
import {
  AddDocument,
  CheckedBox,
  Delete, edit,
  Eye,
  InfoCircle,
  MenuTable,
  Pencil,
  People,
  RefreshCircle,
  StarFilled,
  StarOutline
} from "../../../../../utilities/assets/shared.assets";
import StatusTag from "../../../../StatusTag/StatusTag";
import Tooltip from "../../../../Tooltip/Tooltip";
import { useNavigate } from "react-router-dom";
import { CheckRolesAccessForLoggedInUser, DOCUMENT_ADD_ROLE, NOTE_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../../../core/components/routes/RoleConstants";

interface DashboardTableRowProps {
  customer: {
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
  };
  index: number;
  rowRefs: React.MutableRefObject<(HTMLTableRowElement | null)[]>;
  rowHeights: number[];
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
  onModalOpen: (type: "accept" | "reject") => void;
  setCustomers: React.Dispatch<
    React.SetStateAction<
      {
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
      }[]
    >
  >;
  popoverOpenRow: number | null;
  setPopoverOpenRow: React.Dispatch<React.SetStateAction<number | null>>;
}

const DashboardTableRow = ({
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
}: DashboardTableRowProps) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const navigate = useNavigate();
  const toggleStar = () => {
    const updatedCustomers = [...rowRefs.current.map((_, i) => ({
      ...rowRefs.current[i]?.dataset.customer
        ? JSON.parse(rowRefs.current[i]?.dataset.customer)
        : customer,
    }))];
    updatedCustomers[index].Important = !updatedCustomers[index].Important;
    setCustomers(updatedCustomers);
  };

  const renderActionIcons = () => {
    return (
      <>
        <PopoverMenu
          position="left"
          index={index}
          onOpenChange={(isOpen: boolean, id: number) => {
            console.log(`Refresh Popover onOpenChange - isOpen: ${isOpen}, Row: ${id}, popoverOpenRow: ${popoverOpenRow}`);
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
          index={index + 1000} // Unique index to avoid conflict with refresh popover
          onOpenChange={(isOpen: boolean, id: number) => {
            console.log(`Menu Popover onOpenChange - isOpen: ${isOpen}, Row: ${id}, popoverOpenRow: ${popoverOpenRow}`);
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
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.(customer);
              navigate("/resource-enrichment-activity", { state: { customer: customer } });
            }}
          >
            <img src={Eye} alt="Activities" className={styles.tableMenuIcon} /> Activities
          </div>
        </PopoverMenu>
      </>
    );
  };

  const handleRowClick = () => {
    console.log(`Row clicked: ${customer.Name}, popoverOpenRow: ${popoverOpenRow}`);
    if (onRowClick) {
      onRowClick(customer);
    }
  };

  const isRowActive = () => {
    const active = hoveredRow === index || popoverOpenRow === index || popoverOpenRow === index + 1000;

    return active;
  };

  return (
    <tr
      ref={(el) => (rowRefs.current[index] = el)}
      onMouseEnter={(e) => {
        e.stopPropagation();
        if (popoverOpenRow === null) {
          setHoveredRow(index);
          // console.log(`Mouse enter - Row: ${index}, popoverOpenRow: ${popoverOpenRow}`);
        }
      }}
      onMouseLeave={(e) => {
        e.stopPropagation();
        if (popoverOpenRow === null) {
          setHoveredRow(null);
          // console.log(`Mouse leave - Row: ${index}, popoverOpenRow: ${popoverOpenRow}`);
        }
      }}
      onClick={handleRowClick}
      className={isRowActive() ? styles.hovered : ""}
      data-customer={JSON.stringify(customer)}
    >
      <td className={styles.starColumn}>
        <span
          className={styles.starIcon}
          onClick={(e) => {
            e.stopPropagation();
            toggleStar();
          }}
        >
          {customer.Important ? (
            <img src={StarFilled} alt="Starred" />
          ) : (
            <img src={StarOutline} alt="Not Starred" />
          )}
        </span>
      </td>
      <td className={styles.dashboardTableCell}>{customer.ID}</td>
      <td className={styles.dashboardTableCell}>{customer["Customer/Vendor"]}</td>
      <td className={styles.dashboardTableCell}>{customer.Name}</td>
      <td className={styles.dashboardTableCell}>{customer["Nick Name"]}</td>
      <td className={styles.dashboardTableCell}>{customer["GST No."]}</td>
      <td className={styles.dashboardTableCell}>{customer.Location}</td>
      <td className={styles.dashboardTableCell}>{customer["Email ID"]}</td>
      <td className={styles.dashboardTableCell}>{customer["Contact No."]}</td>
      <td className={styles.dashboardTableCell}>{customer.Balance}</td>
      <td className={styles.dashboardTableCell}>
        {customer.Status === "Completed" ? (
          <StatusTag status={customer.Status}>
            <Tooltip
              content="Order approved. All the informations are accurate and no corruption present"
              position="bottom-left"
            >
              <img src={InfoCircle} alt="Info" />
            </Tooltip>
          </StatusTag>
        ) : (
          <StatusTag status={customer.Status} />
        )}
      </td>
      <td className={styles.dashboardTableCell}>{customer["Date & Time"]}</td>
      <div
        className={`${styles.menuOption} ${isRowActive() ? styles.visible : ""}`}
        style={{ height: rowHeights[index] || "100%" }}
      >
        {renderActionIcons()}
      </div>
    </tr>
  );
};

export default DashboardTableRow;