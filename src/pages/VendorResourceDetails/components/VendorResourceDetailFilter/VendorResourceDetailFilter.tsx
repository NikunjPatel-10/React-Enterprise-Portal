import React, {  useState } from "react";
import "./ResourceEnrichmentDetailFilter.css";
import Overlay from "../../../../shared/components/Overlay/Overlay";
import { CloseCircle } from "../../../../shared/utilities/assets/shared.assets";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox";
import RangeSlider from "../../../../shared/components/RangeSelector/RangeSelector";
import Button from "../../../../shared/components/Buttons/Button";

interface FilterSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const recentActivityOptions = ['Last Week', 'Last 30 Days', 'Last 3 Months', 'Last 6 Months', 'Last 12 Months'];
const VendorResourceDetailFilter: React.FC<FilterSidebarProps> = ({ isOpen, onClose }) => {
    const [minValue, setMinValue] = useState<number>(50000);
    const [maxValue, setMaxValue] = useState<number>(150000);
      const [selectedModules, setSelectedModules] = useState<string[]>([]);
    
    // Handler for range changes
    const handleRangeChange = (from: number, to: number) => {
      setMinValue(from);
      setMaxValue(to);
      
   
      console.log(`Range changed: ${from} - ${to}`);
      
    
    };

    
      const toggleSelection = (
        value: string,
        list: string[],
        setList: React.Dispatch<React.SetStateAction<string[]>>
      ) => {
        setList(list.includes(value) ? list.filter(v => v !== value) : [...list, value]);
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


  {/* Modules */}
      <div className="filter-section">
        <h4 className="filter-subtitle">Recent Activity</h4>
        {recentActivityOptions.map(activity => (
          <CheckboxButton
            key={activity}
            label={activity}
            value={activity}
            name="modules"
            checked={selectedModules.includes(activity)}
            onChange={(value) =>
              toggleSelection(value, selectedModules, setSelectedModules)
            }
          />
        ))}


          <div className="filter-group">
            <label>Product Balance</label>
          <RangeSlider         initialMin={0}
        initialMax={500000}
        initialFrom={minValue}
        initialTo={maxValue}
        onRangeChange={handleRangeChange}
/>
          </div>


          <div className="sidebar-actions">
          <Button variant="tertiary" onClick={onClose}>Cancel</Button>
           <Button variant="primary">Apply Filter</Button>
          </div>
        </div>
        </div>
      </Overlay>
    </>
  );
};

export default VendorResourceDetailFilter;
