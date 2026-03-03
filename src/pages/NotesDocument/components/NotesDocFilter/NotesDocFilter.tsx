import React, {  useState } from "react";
import "./NotesDocFilter.css";
import Overlay from "../../../../shared/components/Overlay/Overlay";
import { Calendar, CloseCircle } from "../../../../shared/utilities/assets/shared.assets";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox";
import Button from "../../../../shared/components/Buttons/Button";

interface FilterSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const recentActivityOptions = ['Last Week', 'Last 30 Days', 'Last 3 Months', 'Last 6 Months', 'Last 12 Months'];
const NotesDocFilter: React.FC<FilterSidebarProps> = ({ isOpen, onClose }) => {

      const [selectedModules, setSelectedModules] = useState<string[]>([]);
  
    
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
<div className="date-range-wrapper">
<div className="date-wrapper">
            <label>From</label>
            <div className="custom-date-input">
              <input type="date" defaultValue="2025-02-12" />
              <img src={Calendar} alt="calendar" className="calendar-icon" />
            </div>
          </div>
          <div className="date-wrapper">
            <label>To</label>
            <div className="custom-date-input">
              <input type="date" defaultValue="2025-02-12" />
              <img src={Calendar} alt="calendar" className="calendar-icon" />
            </div>
          </div>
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

export default NotesDocFilter;
