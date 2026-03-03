import { useState, useEffect } from "react";
import "./FieldListHeader.css";
import {
  AddCircular,
  ArrowDown,
} from "../../../../../shared/utilities/assets/shared.assets";
import SearchBar from "../../../../../shared/components/Inputs/SearchBar/SearchBar";
import SelectPopover from "../../../../../shared/components/Popover/SelectPopover";
import Button from "../../../../../shared/components/Buttons/Button";
import {
  CheckRolesAccessForLoggedInUser,
  ORG_ADMIN_ROLE,
  FIELD_ADD_ROLE,
} from "../../../../../core/components/routes/RoleConstants.ts";
import {useNavigate} from "react-router-dom";
import {ROUTES} from "../../../../../core/utilities/constants/routes.tsx";

const Status = [
  {
    value: "active",
    label: "Active",
  },
  {
    value: "inActive",
    label: "In Active",
  },
];

interface FieldListHeaderProps {
  searchParam: string;
  onSearchChange: (value: string) => void;
  onActiveFilterChange: (value: string) => void;
}

const FieldListHeader = ({
  searchParam,
  onSearchChange,
  onActiveFilterChange,
}: FieldListHeaderProps) => {
  const [statusFilter, setStatusFilter] = useState<string>("active");
  const navigate = useNavigate()

  // Sync statusFilter with onActiveFilterChange
  useEffect(() => {
    onActiveFilterChange(statusFilter);
  }, [statusFilter])

  const handleStatusSelect = (value: string) => {
    setStatusFilter(value);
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
            <span>
                {statusFilter
                  ? Status.find((opt) => opt.value === statusFilter)?.label
                  : "Status"}
              </span>
              <span className="dropdown-arrow">
                <img src={ArrowDown} alt="Dropdown" />
              </span>
            </div>
          }
          position="left"
          options={Status}
          onSelect={handleStatusSelect}
          selectedValue={statusFilter} // Pass the selected value
        />
        <span className="divider"></span>
        {CheckRolesAccessForLoggedInUser([ORG_ADMIN_ROLE, FIELD_ADD_ROLE]) && (
          <Button onClick={() => (navigate(ROUTES.FIELD_SETUP_FIELD_CREATE))}>
            Create New <img src={AddCircular} height={28} />
          </Button>
        )}
      </div>
    </div>
  );
};

export default FieldListHeader;