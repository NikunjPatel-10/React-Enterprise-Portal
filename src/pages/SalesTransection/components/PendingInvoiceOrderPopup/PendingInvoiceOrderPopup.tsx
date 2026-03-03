import React, { useState, useEffect, useRef } from "react";
import styles from "./PendingInvoiceOrderPopup.module.css";
import Button from "../../../../shared/components/Buttons/Button";
import { ArrowDown, ArrowLeft } from "../../../../shared/utilities/assets/shared.assets";
import PendingSalesOrderTable from "../../../../shared/components/Table/components/PendingOrdersTable/PendingSalesOrderTable";
import PendingInvoiceHeader from "../../../../shared/components/Table/components/PendingOrdersTable/components/PendingInvoiceHeader/PendingInvoiceHeader";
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

export interface PendingInvoiceOrder {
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

interface PendingInvoiceOrdersPopupProps {
  isOpen: boolean;
  onClose: () => void;
  orders?: PendingInvoiceOrder[];
  onPendingInvoiceOrdersSelect ? : (selectedOrders: any) =>  void
}

export const PendingInvoiceOrdersPopup: React.FC<PendingInvoiceOrdersPopupProps> = ({
  isOpen,
  onClose,
  orders,
  onPendingInvoiceOrdersSelect
}) => {
  const popupRef = useRef<HTMLDivElement>(null);
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        // onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  const handleConvertInvoice = () => {
    const selectedData = orders?.filter(order => selectedOrders.includes(order.orderNumber));
    if (onPendingInvoiceOrdersSelect) {
        console.log("pending orders", selectedData)
      onPendingInvoiceOrdersSelect(selectedData);
      onClose()
    }
    console.log("Selected Orders for Conversion:", selectedData);
  };

  if (!isOpen) return null;

  return (
    <div className={styles.popupOverlay}>
      <div className={styles.popupContent} ref={popupRef}>
        <h2 className={styles.popupTitle}>Pending Invoice Orders</h2>
        <div className={styles.tableContainer}>

            <PendingInvoiceHeader/>
          <PendingSalesOrderTable data={orders} onSelectionChange={setSelectedOrders} />
        </div>
        <div className={styles.popupActions}>
          <Button variant="tertiary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleConvertInvoice}
            disabled={selectedOrders.length === 0}
          >
            Convert Invoice
          </Button>
        </div>
      </div>
    </div>
  );
};