import React, { useEffect } from "react";
import ReactDOM from "react-dom";
import styles from "./SalesOrderFilterPopup.module.css";
import Input from "../../../../shared/components/Inputs/Input/Input";
import Button from "../../../../shared/components/Buttons/Button";
import { CloseCircle, RedCross } from "../../../../shared/utilities/assets/shared.assets";

interface FilterPopupProps {
  isActive: boolean;
  onFilterClose: () => void;
  onApply: (filters: { dateRange: string; customer: string; category: string; status: string }) => void;
  initialFilters?: { dateRange: string; customer: string; category: string; status: string };
}

const SalesOrderFilterPopup: React.FC<FilterPopupProps> = ({
  isActive,
  onFilterClose,
  onApply,
  initialFilters = { dateRange: "", customer: "", category: "", status: "" },
}) => {
  const [filters, setFilters] = React.useState(initialFilters);

  useEffect(() => {
    if (isActive) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isActive]);

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation(); // Prevent event from reaching document
    if (e.target === e.currentTarget) {
      onFilterClose();
    }
  };

  const handleApply = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation(); // Prevent event from reaching document
    onApply(filters);
    onFilterClose();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  if (!isActive) return null;

  return ReactDOM.createPortal(
    <div className={styles.popupOverlay} onClick={handleOverlayClick}>
      <div className={styles.filterWrapper} onClick={(e) => e.stopPropagation()}>
        <h2 className={styles.filterTitle}>Filters <button  onClick={() => {
              onFilterClose();
    
            }}>X</button></h2>
        <div className={styles.filterItemsWrapper}>

        <div className={styles.filterItem}>
          <Input
            label="Date Range"
            name="dateRange"
            type="date"
            value={filters.dateRange}
            onChange={handleChange}
          />
        </div>
        <div className={styles.filterItem}>
          <Input
            label="Customer"
            name="customer"
            type="text"
            value={filters.customer}
            onChange={handleChange}
            placeholder="Enter customer name"
          />
        </div>
        <div className={styles.filterItem}>
          <Input
            label="Product Category"
            name="category"
            type="text"
            value={filters.category}
            onChange={handleChange}
            placeholder="Enter category"
          />
        </div>
        <div className={styles.filterItem}>
          <Input
            label="Status"
            name="status"
            type="text"
            value={filters.status}
            onChange={handleChange}
            placeholder="Enter status"
          />
        </div>
        <div className={styles.filterActions}>
          <Button variant="primary" onClick={handleApply}>
            Apply
          </Button>
          {/* <Button
            variant="secondary"
            onClick={() => {
              onFilterClose();
    
            }}
          >
            Cancel
          </Button> */}
        </div>
                  
        </div>
      </div>
    </div>,
    document.body
  );
};

export default SalesOrderFilterPopup;