import { useState } from "react";
import "./PaymentHistoryHeader.css";
import {
  ArrowDown,
  ExportIcon,
  Filter,
  sort,
} from "../../../../../utilities/assets/shared.assets";
import CheckboxButton from "../../../../CheckBox/CheckBox";
import PopoverMenu from "../../../../Popover/Popover";
import StatusTag from "../../../../StatusTag/StatusTag";
import SearchBar from "../../../../Inputs/SearchBar/SearchBar";
import PaymentHistoryFilter from "../PaymentHistoryFilter/PaymentHistoryFilter";

const statusOptions = [
  {
    key: "approval",
    label: "Waiting For Approval",
    desc: "Customer added and waiting for approval",
  },
  {
    key: "approved",
    label: "completed",
    desc: "Customer approved to system",
  },
  {
    key: "rejected",
    label: "Rejected",
    desc: "Customer rejected from system",
  },
  {
    key: "moreInfo",
    label: "Looking for more",
    desc: "Need more information from customers",
  },
];

const Categories = [
  {
    key: "vip",
    label: "VIP",
  },
  {
    key: "Regular",
    label: "Regular",
  },
  {
    key: "New",
    label: "New",
  },
];

const PaymentHistoryHeader = () => {
  const [isChecked, setIsChecked] = useState(false);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [customerFilter, setCustomerFilter] = useState<Record<string, boolean>>(
    {}
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleChange = (value: string, isChecked: boolean) => {
    setChecked((prev) => ({ ...prev, [value]: isChecked }));
  };

  const handleCustomerChecked = (value: string, isChecked: boolean) => {
    setCustomerFilter((prev) => ({ ...prev, [value]: isChecked }));
  };

  return (
    <div className="customerList-table-header">
      <div className="table-header-left ">
        <SearchBar
          placeholder="Search"
          searchValue=""
          onChange={(value) => console.log(value)}
        />
        <span className="divider"></span>
        <button className="icon-button" onClick={() => setSidebarOpen(true)}>
          <img src={Filter} />
        </button>
        <PaymentHistoryFilter
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <button className="icon-button">
          <img src={sort} />
        </button>
      </div>
      <div className="table-header-right">
        <PopoverMenu
          trigger={
            <button className="">
              <div className=" dropdown">
                <span>Status</span>
                <span className="dropdown-arrow">
                  <img src={ArrowDown} />
                </span>
              </div>
            </button>
          }
          position="left"
        >
          {statusOptions.map((opt) => (
            <div key={opt.key}>
              <CheckboxButton
                value={opt.key}
                name="status"
                checked={checked[opt.key] || false}
                onChange={handleChange}
                label={
                  <div className="status-label-container">
                    <div className={`status-label`}>
                      <StatusTag status={opt.label} />
                    </div>
                    {opt.desc && <div className="status-desc">{opt.desc}</div>}
                  </div>
                }
              />
              {/* {opt.divider && <hr className="status-divider" />} */}
            </div>
          ))}
        </PopoverMenu>

        {/* 
        <div className=" dropdown">
          <span>Status</span>
          <span className="dropdown-arrow">
            <img src={ArrowDown} />
          </span>
        </div> */}

        <span className="divider"></span>

        <CheckboxButton
          label="Show marked as important only"
          value="1"
          name="cardcheckbox"
          checked={isChecked}
          onChange={(value, checked) => setIsChecked(checked)}
        />
        <span className="divider"></span>
        <button className="export-button">
          <img src={ExportIcon} alt="Download" />
        </button>
      </div>
    </div>
  );
};

export default PaymentHistoryHeader;
