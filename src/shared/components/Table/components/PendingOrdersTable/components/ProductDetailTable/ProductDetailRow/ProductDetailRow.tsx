import React, { useState } from "react";
import styles from "./ProductDetailRow.module.css";
import { ArrowDown, ArrowTop, ArrowUp } from "../../../../../../../utilities/assets/shared.assets";

interface ProductTradingConfiguration {
  gstPercentage: number;
  gstAmount: number;
  amount: number;
  quantity: number;
  netRate: number;
}

interface InvoiceProduct {
  productName: string;
  productId: string;
  quantity: number;
  categoryHierarchy: string;
  amount: number;
  tradingConfiguration: ProductTradingConfiguration;
}

interface ProductDetailRowProps {
  product: InvoiceProduct;
  productIndex: number;
  onRowClick: () => void;
  isExpanded: boolean;
}

const ProductDetailRow: React.FC<ProductDetailRowProps> = ({ product, productIndex, onRowClick, isExpanded }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <tr
      key={productIndex}
      onClick={onRowClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`${styles["dataTable tbody tr"]} ${hovered && !isExpanded ? styles.hovered : ""} ${isExpanded ? styles.expanded : ""}`}
    >
      <td className={styles.dashboardTableCell}>{isExpanded ? <img src={ArrowTop}/> :  <img src={ArrowDown}/> }</td>
      <td className={styles.dashboardTableCell}>{product.productName}</td>
      <td className={styles.dashboardTableCell}>{product.productId}</td>
      <td className={styles.dashboardTableCell}>{product.quantity}</td>
      <td className={styles.dashboardTableCell}>{product.categoryHierarchy}</td>
      <td className={styles.dashboardTableCell}>₹{product.amount}</td>
    </tr>
  );
};

export default ProductDetailRow;