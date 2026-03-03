import { useEffect, useState } from "react";
import "./TdsListHeader.css";
import {
  AddCircular,
  ArrowDown,
} from "../../../../../shared/utilities/assets/shared.assets";
import SearchBar from "../../../../../shared/components/Inputs/SearchBar/SearchBar";
import SelectPopover from "../../../../../shared/components/Popover/SelectPopover";
import { useNavigate } from "react-router-dom";
import Button from "../../../../../shared/components/Buttons/Button";
import {
  CheckRolesAccessForLoggedInUser,
  ORG_ADMIN_ROLE,
  TDS_TCS_ADD_ROLE,
} from "../../../../../core/components/routes/RoleConstants";
import { ROUTES } from "../../../../../core/utilities/constants/routes";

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

interface TdsListHeaderProps {
  searchParam: string;
  onSearchChange: (value: string) => void;
  onActiveFilterChange: (value: string) => void;
}

const TdsListHeader = ({
  searchParam,
  onSearchChange,
  onActiveFilterChange,
}: TdsListHeaderProps) => {
  const [statusFilter, setStatusFilter] = useState<string>("active"); // default
  const navigate = useNavigate();

  // Sync statusFilter with onActiveFilterChange
  useEffect(() => {
    onActiveFilterChange(statusFilter);
  }, [statusFilter, onActiveFilterChange]);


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
          selectedValue={statusFilter} 
        />
        {CheckRolesAccessForLoggedInUser([
          TDS_TCS_ADD_ROLE,
          ORG_ADMIN_ROLE,
        ]) && (
          <Button
            onClick={() => navigate(ROUTES.CREATE_TDS)}
          >
            Create New <img src={AddCircular} height={28} />
          </Button>
        )}
      </div>
    </div>
  );
};

export default TdsListHeader;
