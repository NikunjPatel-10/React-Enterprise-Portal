import React, { useState } from "react";
import styles from "./PendingSalesOrderRow.module.css";
import Button from "../../../../../Buttons/Button";
import StatusTag from "../../../../../StatusTag/StatusTag";
import CheckboxButton from "../../../../../CheckBox/CheckBox";
import { ArrowDown, ArrowTop } from "../../../../../../utilities/assets/shared.assets";

interface PendingInvoiceOrder {
  orderDate: string;
  orderNumber: string;
  productCount: number;
  itemCount: number;
  totalCost: number;
  status: "pending" | "confirmed";
  products: any[];
  gstPercentage: number;
  gstAmount: number;
}

interface PendingSalesOrderRowProps {
  order: PendingInvoiceOrder;
  orderIndex: number;
  onRowClick: () => void;
  isExpanded: boolean;
  onSelect: (selected: boolean) => void;
  isSelected: boolean;
}

const PendingSalesOrderRow: React.FC<PendingSalesOrderRowProps> = ({
  order,
  orderIndex,
  onRowClick,
  isExpanded,
  onSelect,
  isSelected,
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <tr
      key={orderIndex}
      onClick={onRowClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`${styles["dataTable-tbody-tr"]} ${hovered && !isExpanded ? styles.hovered : ""} ${
        isExpanded ? styles.expanded : ""
      }`}
    >
      <td className={`${styles.dashboardTableCell} `} onClick={(e) => e.stopPropagation()}>
        <div className={styles.checkboxContainer}>
      
        <CheckboxButton
          value={order.orderNumber}
          name="orderSelect"
          checked={isSelected}
          onChange={(value, checked) => onSelect(checked)}
        />  {isExpanded ? <img src={ArrowTop}/> :  <img src={ArrowDown}/> }
              
        </div>
      </td>
      <td className={styles.dashboardTableCell}>{order.orderDate}</td>
      <td className={styles.dashboardTableCell}>{order.orderNumber}</td>
      <td className={styles.dashboardTableCell}>{order.productCount} Products</td>
      <td className={styles.dashboardTableCell}>{order.itemCount} items</td>
      <td className={styles.dashboardTableCell}>₹{order.totalCost}</td>
      <td className={styles.dashboardTableCell}>
        <StatusTag status={order.status} />
      </td>
      <td className={styles.dashboardTableCell}>
        <Button variant="tertiary" >
          Convert to Invoice
        </Button>
      </td>
    </tr>
  );
};

export default PendingSalesOrderRow;
