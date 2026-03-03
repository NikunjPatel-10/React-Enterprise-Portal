import React, { useState, useRef, useEffect } from "react";
import styles from "./PendingSalesOrderTable.module.css";
import ProductDetailTable from "./components/ProductDetailTable/ProductDetailTable";
import PendingSalesOrderRow from "./components/PendingSalesOrderRow/PendingSalesOrderRow";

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

interface PendingInvoiceOrder {
  orderDate: string;
  orderNumber: string;
  productCount: number;
  itemCount: number;
  totalCost: number;
  status: "Pending" | "Confirmed";
  products: InvoiceProduct[];
  gstPercentage: number;
  gstAmount: number;
}

const PendingSalesOrderTable: React.FC<{ data: PendingInvoiceOrder[]; onSelectionChange: (selected: string[]) => void }> = ({ data, onSelectionChange }) => {
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);

  const tableHeaders = [ "","Order Date", "Order Number", "Product Count", "Item Count", "Total Cost", "Status", ""];

  useEffect(() => {
    onSelectionChange(selectedOrders);
  }, [selectedOrders, onSelectionChange]);

  if (!data || data.length === 0) {
    return <div className={styles.tableSection}>No data available</div>;
  }

  return (
    <div className={styles.tableSection}>
      <table className={styles.dataTable}>
        <thead>
          <tr>
            {tableHeaders.map((header, index) => (
              <th key={index}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((order, orderIndex) => (
            <>
              <PendingSalesOrderRow
                key={orderIndex}
                order={order}
                orderIndex={orderIndex}
                onRowClick={() => setExpandedOrder(expandedOrder === orderIndex ? null : orderIndex)}
                isExpanded={expandedOrder === orderIndex}
                onSelect={(selected) => {
                  setSelectedOrders((prev) =>
                    selected ? [...prev, order.orderNumber] : prev.filter((id) => id !== order.orderNumber)
                  );
                }}
                isSelected={selectedOrders.includes(order.orderNumber)}
              />
              {expandedOrder === orderIndex && (
                <tr>
                  <td colSpan={8} className={styles.productTableRow}>
                    <ProductDetailTable products={order.products} />
                  </td>
                </tr>
              )}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PendingSalesOrderTable;