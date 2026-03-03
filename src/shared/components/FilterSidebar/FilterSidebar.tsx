import React, { useState } from "react";
import "./FilterSidebar.css";
import { Calendar, CloseCircle } from "../../utilities/assets/shared.assets";
import SelectInput from "../Inputs/SelectInput/SelectInput";
import Overlay from "../Overlay/Overlay";
import Button from "../Buttons/Button";
import RangeSlider from "../RangeSelector/RangeSelector";
import Input from "../Inputs/Input/Input";
import {STRINGS} from "../../../core/utilities/constants/strings.tsx";

interface FilterSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const FilterSidebar: React.FC<FilterSidebarProps> = ({ isOpen, onClose }) => {
    const [minValue, setMinValue] = useState<number>(50000);
    const [maxValue, setMaxValue] = useState<number>(150000);
    
    // Handler for range changes
    const handleRangeChange = (from: number, to: number) => {
      setMinValue(from);
      setMaxValue(to);
    };
    
  return (
    <>
      {/* <div className={`overlay ${isOpen ? 'active' : ''}`} onClick={onClose} /> */}
      <Overlay isActive={isOpen} dismisable={onClose}>
        <div className={`sidebar ${isOpen ? "open" : ""}`} onClick={(e) => e.stopPropagation()}>
          <div className="filter-header">
            <h3 className="filter-title">{STRINGS.FILTERS}</h3>
            <button className="close-button" onClick={onClose}>
              <img src={CloseCircle} />
            </button>
          </div>

          <span className="filter-divider"></span>

          <Input
            label="Customer/Vendor Name"
            placeholder="Enter Input Text"
          />
          <Input label="Has The Words" placeholder="Keywords" />
          <Input label="Doesn't Have" placeholder="Keywords" />
          <SelectInput
            label="Date Within"
            options={[
              { label: "2 Weeks", value: "14" },
              { label: "1 Month", value: "28" },
            ]}
            value="14"
            onChange={() => {}}
          />

          <div className="date-wrapper">
            <label>Date</label>
            <div className="custom-date-input">
              <input type="date" defaultValue="2025-02-12" />
              <img src={Calendar} alt="calendar" className="calendar-icon" />
            </div>
          </div>

          <div className="filter-group">
            <label>Balance</label>
          <RangeSlider         initialMin={0}
        initialMax={500000}
        initialFrom={minValue}
        initialTo={maxValue}
        onRangeChange={handleRangeChange}/>
          </div>
          <div className="sidebar-actions">
            <Button variant="tertiary" onClick={onClose}>{STRINGS.CANCEL}</Button>
            <Button variant="primary">{STRINGS.APPLY_FILTER}</Button>
          </div>
        </div>
      </Overlay>
    </>
  );
};

export default FilterSidebar;
