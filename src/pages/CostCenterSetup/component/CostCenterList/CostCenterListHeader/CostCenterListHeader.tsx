import "./CostCenterListHeader.css";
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
  COST_CENTER_ADD_ROLE,
} from "../../../../../core/components/routes/RoleConstants";
import { useNavigate } from "react-router-dom";
import { Active_InActive_Status_Options } from "../../../../../core/utilities/constants/core.constant";
import { ROUTES } from "../../../../../core/utilities/constants/routes";
import CheckboxButton from "../../../../../shared/components/CheckBox/CheckBox.tsx";
import React, {useCallback} from "react";

interface CostCenterListHeaderProps {
  searchParam: string;
  onSearchChange: (value: string) => void;
  onActiveFilterChange: (value: string) => void;
  status: string;
  isImportant: any;
  setIsImportant: any;
}

const CostCenterListHeader = ({
  searchParam,
  onSearchChange,
  onActiveFilterChange,
  status,
                                setIsImportant,
                                isImportant,
}: CostCenterListHeaderProps) => {
  const navigate = useNavigate();

  const handleStatusSelect = (value: string) => {
    onActiveFilterChange(value);
  };
  const handleImportantChange = useCallback((value: string, checked: boolean) => {
    setIsImportant(checked);
  }, []);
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
                {status
                  ? Active_InActive_Status_Options.find((opt) => opt.value === status)?.label
                  : "Status"}
              </span>
              <span className="dropdown-arrow">
                <img src={ArrowDown} alt="Dropdown" />
              </span>
            </div>
          }
          position="left"
          options={Active_InActive_Status_Options}
          onSelect={handleStatusSelect}
          selectedValue={status} 
        />
        <span className="divider"></span>
        <CheckboxButton
            label="Show marked as important only"
            value="1"
            name="isImportant"
            checked={isImportant}
            onChange={handleImportantChange}
        />
        <span className="divider"></span>
        {CheckRolesAccessForLoggedInUser([COST_CENTER_ADD_ROLE, ORG_ADMIN_ROLE]) && (
          <Button
            onClick={() => navigate( ROUTES.CREATE_COST_CENTER)}
            style={{ display: "flex", alignItems: "center", gap: "5px" }}
          >
            Create New <img src={AddCircular} height={28} />
          </Button>
        )}
      </div>
    </div>
  );
};

export default CostCenterListHeader;