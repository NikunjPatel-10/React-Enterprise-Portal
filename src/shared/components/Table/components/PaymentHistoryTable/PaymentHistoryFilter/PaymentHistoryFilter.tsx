import React, { useState } from "react";
import "./PaymentHistoryFilter.css";
import Overlay from "../../../../Overlay/Overlay";
import {
  CloseCircle,
} from "../../../../../utilities/assets/shared.assets";
import Input from "../../../../Inputs/Input/Input";
import SelectInput from "../../../../Inputs/SelectInput/SelectInput";
import Button from "../../../../Buttons/Button";

interface FilterSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const PaymentHistoryFilter: React.FC<FilterSidebarProps> = ({ isOpen, onClose }) => {
  const [minValue, setMinValue] = useState<number>(50000);
  const [maxValue, setMaxValue] = useState<number>(150000);

  // Handler for range changes
  const handleRangeChange = (from: number, to: number) => {
    setMinValue(from);
    setMaxValue(to);

    console.log(`Range changed: ${from} - ${to}`);
  };

  return (
    <>
      {/* <div className={`overlay ${isOpen ? 'active' : ''}`} onClick={onClose} /> */}
      <Overlay isActive={isOpen} dismisable={onClose}>
        <div className={`sidebar ${isOpen ? "open" : ""}`} onClick={(e) => e.stopPropagation()}>
          <div className="filter-header">
            <h3 className="filter-title">Filters</h3>
            <button className="close-button" onClick={onClose}>
              <img src={CloseCircle} />
            </button>
          </div>

          <span className="filter-divider"></span>

          <Input label="Has The Words" placeholder="Keywords" />
          <Input label="Doesn't Have" placeholder="Keywords" />
          <SelectInput
            label="Date Within"
            // placeholder='Select Date Range'
            options={[
              { label: "2 Weeks", value: "14" },
              { label: "1 Month", value: "28" },
            ]}
            value="14"
            onChange={() => {}}
          />

          <div className="sidebar-actions">
            <Button variant="tertiary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary">Apply Filter</Button>
          </div>
        </div>
      </Overlay>
    </>
  );
};

export default PaymentHistoryFilter;
