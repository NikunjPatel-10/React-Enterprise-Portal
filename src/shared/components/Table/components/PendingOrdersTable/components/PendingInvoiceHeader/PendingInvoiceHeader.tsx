import { useState } from "react";
import styles from "./PendingInvoiceHeader.module.css";
import SearchBar from "../../../../../Inputs/SearchBar/SearchBar";
import PopoverMenu from "../../../../../Popover/Popover";
import { ArrowDown, ExportIcon, Filter, sort } from "../../../../../../utilities/assets/shared.assets";
import CheckboxButton from "../../../../../CheckBox/CheckBox";
import StatusTag from "../../../../../StatusTag/StatusTag";
import SalesOrderFilterPopup from "../../../../../../../pages/SalesTransection/components/SalesOrdersFilter/SalesOrderFilterPopup";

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

const PendingInvoiceHeader = () => {
  const [isChecked, setIsChecked] = useState(false);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
const [isFilterOpen,setIsFilterOpen] = useState<boolean>(false)
  const handleChange = (value: string, isChecked: boolean) => {
    setChecked((prev) => ({ ...prev, [value]: isChecked }));
  };

  return (
    <div className={styles.header}>
      <div className={styles.left}>
        <SearchBar
          placeholder="Search"
          searchValue=""
          onChange={(value) => console.log(value)}
        />
        <span className={styles.divider}></span>
        <button className={styles.iconButton} onClick={()=> setIsFilterOpen(true)}>
          <img src={Filter} />
        </button>

        {/* <InvoiceFilter isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} /> */}

        <button className={styles.iconButton} >
          <img src={sort} />
        </button>
      </div>

      <div className={styles.right}>
        <PopoverMenu
          trigger={
            <button>
              <div className={styles.dropdown}>
                <span>Order Status</span>
                <span className={styles.dropdownArrow}>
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
                  <div className={styles.statusLabelContainer}>
                    <div className={styles.statusLabel}>
                      <StatusTag status={opt.label} />
                    </div>
                    {opt.desc && <div className={styles.statusDesc}>{opt.desc}</div>}
                  </div>
                }
              />
            </div>
          ))}
        </PopoverMenu>
      </div>
<SalesOrderFilterPopup isActive={isFilterOpen} onFilterClose={() => {
  setIsFilterOpen(false)}} onApply={()=> {}}/>
    </div>
  );
};

export default PendingInvoiceHeader;
