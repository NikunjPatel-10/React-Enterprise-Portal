"use client";

import { useState } from "react";
import styles from "./CustomerTableRow.module.css";
import PopoverMenu from "../../../../../../shared/components/Popover/Popover";
import { Eye, InfoCircle, MenuTable, Pencil, StarFilled, StarOutline } from "../../../../../utilities/assets/shared.assets";
import StatusTag from "../../../../StatusTag/StatusTag";
import Tooltip from "../../../../Tooltip/Tooltip";

interface CustomerTableRowProps {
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
  onRowClick?: (rowData: { customerName: string; email: string; phone: string; status: string; important: boolean }) => void;
  onEdit?: (rowData: { customerName: string; email: string; phone: string; status: string; important: boolean }) => void;
  onView?: (rowData: { customerName: string; email: string; phone: string; status: string; important: boolean }) => void;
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

const CustomerTableRow = ({
  customer,
  index,
  rowRefs,
  rowHeights,
  onRowClick,
  onEdit,
  onView,
  setCustomers,
  popoverOpenRow,
  setPopoverOpenRow,
}: CustomerTableRowProps) => {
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

  const renderActionIcons = () => {
    return (
      <div onMouseEnter={(e) => e.stopPropagation()} onMouseLeave={(e) => e.stopPropagation()}>
        <PopoverMenu
          position="left"
          index={index}
          trigger={
            <div className={styles.menuButton}>
              <img src={MenuTable} alt="More" className={styles.tableMenuIcon} />
            </div>
          }
          onOpenChange={(isOpen: boolean, id: number) => {
            console.log(`Popover onOpenChange - isOpen: ${isOpen}, Row: ${id}, popoverOpenRow: ${popoverOpenRow}`);
            setPopoverOpenRow(isOpen ? id : null);
            if (isOpen) {
              setHoveredRow(null);
            }
          }}
        >
          <div
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.({
                customerName: customer.Name,
                email: customer["Email ID"],
                phone: customer["Contact No."],
                status: customer.Status,
                important: customer.Important,
              });
            }}
          >
            <img src={Pencil} alt="Edit" className={styles.tableMenuIcon} /> Edit
          </div>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onView?.({
                customerName: customer.Name,
                email: customer["Email ID"],
                phone: customer["Contact No."],
                status: customer.Status,
                important: customer.Important,
              });
            }}
          >
            <img src={Eye} alt="View" className={styles.tableMenuIcon} /> View
          </div>
        </PopoverMenu>
      </div>
    );
  };

  const handleRowClick = () => {
    console.log(`Row clicked: ${customer.Name}, popoverOpenRow: ${popoverOpenRow}`);
    if (onRowClick) {
      onRowClick({
        customerName: customer.Name,
        email: customer["Email ID"],
        phone: customer["Contact No."],
        status: customer.Status,
        important: customer.Important,
      });
    }
  };

  const isRowActive = () => {
    const active = popoverOpenRow === index || hoveredRow === index;
   
    return active;
  };

  return (
    <tr
      ref={(el) => (rowRefs.current[index] = el)}
      onMouseEnter={(e) => {
        e.stopPropagation();
        if (popoverOpenRow === null) {
          setHoveredRow(index);
          console.log(`Mouse enter - Row: ${index}, popoverOpenRow: ${popoverOpenRow}`);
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
              content="Customer approved. All the informations are accurate and no corruption present"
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

export default CustomerTableRow;