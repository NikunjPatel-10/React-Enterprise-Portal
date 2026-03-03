import { useEffect, useState } from "react";
import "./StockCategorySetupListHeader.css";
import {
  AddCircular,
  ArrowDown,
} from "../../../../../shared/utilities/assets/shared.assets";
import SearchBar from "../../../../../shared/components/Inputs/SearchBar/SearchBar";
import SelectPopover from "../../../../../shared/components/Popover/SelectPopover";
import { CheckRolesAccessForLoggedInUser, STOCK_CATEGORY_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../../core/components/routes/RoleConstants";
import Button from "../../../../../shared/components/Buttons/Button";
import { ROUTES } from "../../../../../core/utilities/constants/routes";
import {useNavigate} from "react-router-dom";
import {STRINGS} from "../../../../../core/utilities/constants/strings.tsx";

interface StockCategorySetupListHeaderProps {
  onSearchChange: (search: string) => void;
  onActiveFilterChange: (isActive: string) => void;
}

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

const StockCategorySetupListHeader = ({
  onSearchChange,
  onActiveFilterChange,
}: StockCategorySetupListHeaderProps) => {
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>('active');
  const navigate = useNavigate()

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    onSearchChange(value);
  };

  useEffect(() => {
    onActiveFilterChange(statusFilter);
  }, [statusFilter]);

  const handleStatusSelect = (value: string) => {
    setStatusFilter(value);
  };

  return (
    <div className="customerList-table-header">
      <div className="table-header-left">
        <SearchBar
          placeholder={STRINGS.SEARCH_HERE}
          searchValue={searchValue}
          onChange={handleSearchChange}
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
           {CheckRolesAccessForLoggedInUser([STOCK_CATEGORY_ADD_ROLE, ORG_ADMIN_ROLE]) &&(<Button
                    onClick={() => {
                        navigate(ROUTES.CREATE_STOCK_CATEGORY);
                    }}
                >
                    Create New <img src={AddCircular} alt="Add" />
                </Button>)}
      </div>
    </div>
  );
};

export default StockCategorySetupListHeader;