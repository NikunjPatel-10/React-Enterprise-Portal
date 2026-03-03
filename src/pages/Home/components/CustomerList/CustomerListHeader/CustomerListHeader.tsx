import { useState } from "react";
import CheckboxButton from "../../../../../shared/components/CheckBox/CheckBox";
import "./CustomerListHeader.css";
import {
  ArrowDown,
  ExportIcon,
  Filter,
  sort,
} from "../../../../../shared/utilities/assets/shared.assets";
import SearchBar from "../../../../../shared/components/Inputs/SearchBar/SearchBar";
import TableViewToggle from "../../../../../shared/components/TableViewToggle/TableViewToggle";
import SelectPopover from "../../../../../shared/components/Popover/SelectPopover";
import StatusTag from "../../../../../shared/components/StatusTag/StatusTag";
import FilterSidebar from "../../../../../shared/components/FilterSidebar/FilterSidebar";

const statusOptions = [
  {
    value: 'approval',
    label: 'Waiting For Approval',
    desc: 'Customer added and waiting for approval',
  },
  {
    value: 'approved',
    label: 'Completed',
    desc: 'Customer approved to system',
  },
  {
    value: 'rejected',
    label: 'Rejected',
    desc: 'Customer rejected from system',
  },
  {
    value: 'moreInfo',
    label: 'Looking for more',
    desc: 'Need more information from customers',
  },
];

const Categories = [
  {
    value: 'vip',
    label: 'VIP',
  },
  {
    value: 'Regular',
    label: 'Regular',
  },
  {
    value: 'New',
    label: 'New',
  },
];

const CustomerListHeader = () => {
  const [isChecked, setIsChecked] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleStatusSelect = (value: string) => {
    setSelectedStatus(value);
  };

  const handleCategorySelect = (value: string) => {
    setSelectedCategory(value);
  };

  return (
    <div className="customerList-table-header">
      <div className="table-header-left">
        <SearchBar
          placeholder="Search"
          searchValue=""
          onChange={(value) => console.log(value)}
        />
        <span className="divider"></span>
        <button className="icon-button" onClick={() => setSidebarOpen(true)}>
          <img src={Filter} />
        </button>
        <FilterSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <button className="icon-button">
          <img src={sort} />
        </button>
      </div>
      <div className="table-header-right">
        <SelectPopover
          border={true}
          trigger={
            <div className="dropdown">
              <span>{selectedStatus || "Status"}</span>
              <span className="dropdown-arrow">
                <img src={ArrowDown} />
              </span>
            </div>
          }
          position="left"
          options={statusOptions}
          onSelect={handleStatusSelect}
          selectedValue={selectedStatus}
        >
          {statusOptions.map((opt) => (
            <div key={opt.value} className="status-label-container">
              <div className="status-label">
                <StatusTag status={opt.label} />
              </div>
              {opt.desc && <div className="status-desc">{opt.desc}</div>}
            </div>
          ))}
        </SelectPopover>
        <span className="divider"></span>
        <SelectPopover
          border={true}
          trigger={
            <div className="dropdown">
              <span>{selectedCategory || "Customer Category"}</span>
              <span className="dropdown-arrow">
                <img src={ArrowDown} />
              </span>
            </div>
          }
          position="left"
          options={Categories}
          onSelect={handleCategorySelect}
          selectedValue={selectedCategory}
        >
          {Categories.map((opt) => (
            <div key={opt.value} className="status-label-container">
              <div className="status-label">{opt.label}</div>
            </div>
          ))}
        </SelectPopover>
        <span className="divider"></span>
        <CheckboxButton
          label="Show marked as important only"
          value="1"
          name="cardcheckbox"
          checked={isChecked}
          onChange={(value, checked) => setIsChecked(checked)}
        />
        <span className="divider"></span>
        <TableViewToggle paramKey="tableview" />
        <span className="divider"></span>
        <button className="export-button">
          <img src={ExportIcon} alt="Download" />
        </button>
      </div>
    </div>
  );
};

export default CustomerListHeader;