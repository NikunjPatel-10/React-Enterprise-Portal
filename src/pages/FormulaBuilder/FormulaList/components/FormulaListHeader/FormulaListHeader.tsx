import { useState, useEffect } from "react";
import "./FormulaListHeader.css";
import {
  AddCircular,
  ArrowDown,
} from "../../../../../shared/utilities/assets/shared.assets.ts";
import SearchBar from "../../../../../shared/components/Inputs/SearchBar/SearchBar.tsx";
import SelectPopover from "../../../../../shared/components/Popover/SelectPopover.tsx";
import Button from "../../../../../shared/components/Buttons/Button.tsx";
import {
  CheckRolesAccessForLoggedInUser,
  ORG_ADMIN_ROLE,
  FIELD_ADD_ROLE,
} from "../../../../../core/components/routes/RoleConstants.ts";
import {ROUTES} from "../../../../../core/utilities/constants/routes.tsx";
import {useNavigate} from "react-router-dom";

const Status = [
  {
    value: "Active",
    label: "Active",
  },
  {
    value: "InActive",
    label: "In Active",
  },
];

interface FormulaListHeaderProps {
  searchParam: string;
  onSearchChange: (value: string) => void;
  onActiveFilterChange: (value: boolean) => void;
}

const FormulaListHeader = ({
  searchParam,
  onSearchChange,
  onActiveFilterChange,
}: FormulaListHeaderProps) => {
  const [statusFilter, setStatusFilter] = useState<Record<string, boolean>>({
    Active: true, // Default to Active
    InActive: false,
  });

  const navigator = useNavigate();

  // Derive the selected value from statusFilter
  const selectedValue = Object.keys(statusFilter).find(
    (key) => statusFilter[key]
  );

  // Sync statusFilter with onActiveFilterChange
  useEffect(() => {
    const isActive = statusFilter["Active"] && !statusFilter["InActive"];
    onActiveFilterChange(isActive);
  }, [statusFilter, onActiveFilterChange]);

  const handleStatusSelect = (value: string) => {
    // Ensure only one status is selected at a time
    const newFilter = { Active: false, InActive: false };
    newFilter[value] = true;
    setStatusFilter(newFilter);
    console.log("Selected status:", value); // Debug log
  };

  return (
    <div className="customerList-table-header">
      <div className="table-header-left">
        <SearchBar
          placeholder="Search"
          searchValue={searchParam}
          onChange={onSearchChange}
        />
      </div>
      <div className="table-header-right">
        <SelectPopover
          border={true}
          trigger={
            <div className="dropdown">
              <span> {selectedValue
          ? Status.find(opt => opt.value === selectedValue)?.label
          : "Status"}</span>
              <span className="dropdown-arrow">
                <img src={ArrowDown} alt="Dropdown" />
              </span>
            </div>
          }
          position="left"
          options={Status}
          onSelect={handleStatusSelect}
          selectedValue={selectedValue} // Pass the selected value
        />
        <span className="divider"></span>
        {CheckRolesAccessForLoggedInUser([ORG_ADMIN_ROLE, FIELD_ADD_ROLE]) && (
          <Button onClick={() => (navigator(ROUTES.CREATE_FORMULA))}>
            Create New <img src={AddCircular} height={28} />
          </Button>
        )}
      </div>
    </div>
  );
};

export default FormulaListHeader;