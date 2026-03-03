import { useState } from "react";
import "./ResourceEnrichmentDetailListHeader.css";
import SearchBar from "../../../../shared/components/Inputs/SearchBar/SearchBar";
import {
  ArrowDown,
  Filter,
  sort,
} from "../../../../shared/utilities/assets/shared.assets";
import SelectPopover from "../../../../shared/components/Popover/SelectPopover";
import StatusTag from "../../../../shared/components/StatusTag/StatusTag";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox";
import ResourceEnrichmentDetailFilter from "../../../ResourceEnrichmentDetails/components/ResourceEnrichmentDetailFilter/ResourceEnrichmentDetailFilter";

const statusOptions = [
  {
    value: "approval",
    label: "In Progress",
    desc: "Customer added and waiting for approval",
  },
  {
    value: "approved",
    label: "Approved",
    desc: "Customer approved to system",
  },
  {
    value: "moreInfo",
    label: "Cancelled",
    desc: "Need more information from customers",
  },
];

const sortOptions = [
  {
    value: "oldest",
    label: "Oldest to Newest",
  },
  {
    value: "newest",
    label: "Newest to Oldest",
  },
];

const VendorResourceDetailListHeader = () => {
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedSort, setSelectedSort] = useState<string>('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleStatusSelect = (value: string) => {
    setSelectedStatus(value);
  };

  const handleSortSelect = (value: string) => {
    setSelectedSort(value);
  };

  return (
    <div className="customerDetailList-header">
      <div className="customerDetailList-header-wrapper">
        <SearchBar
          placeholder="Search"
          searchValue=""
          onChange={(value) => console.log(value)}
        />

        <div className="customerDetailList-header-right">
          <span className="divider"></span>
          <button className="icon-button" onClick={() => setSidebarOpen(true)}>
            <img src={Filter} />
          </button>
          <ResourceEnrichmentDetailFilter
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />

          <SelectPopover
            border={true}
            trigger={
              <button className="icon-button">
                <img src={sort} />
              </button>
            }
            position="left"
            options={sortOptions}
            onSelect={handleSortSelect}
            selectedValue={selectedSort}
          >
            {sortOptions.map((opt) => (
              <div key={opt.value} className="status-label-container">
                <div className="status-label">{opt.label}</div>
              </div>
            ))}
          </SelectPopover>

          <span className="divider"></span>

          <SelectPopover
            border={true}
            trigger={
              <div className="dropdown">
                <span style={{ textWrap: "nowrap" }}>
                  {selectedStatus || "Order Status"}
                </span>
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
        </div>
      </div>
    </div>
  );
};

export default VendorResourceDetailListHeader;