import { useEffect, useState } from "react";
import "./GstGroupSetupListHeader.css";
import {
  AddCircular,
  ArrowDown,
} from "../../../../../shared/utilities/assets/shared.assets";
import SearchBar from "../../../../../shared/components/Inputs/SearchBar/SearchBar";
import SelectPopover from "../../../../../shared/components/Popover/SelectPopover";
import {
  CheckRolesAccessForLoggedInUser,
  STOCK_CATEGORY_ADD_ROLE,
  ORG_ADMIN_ROLE,
  UNIT_ADD_ROLE
} from "../../../../../core/components/routes/RoleConstants";
import Button from "../../../../../shared/components/Buttons/Button";
import {useNavigate} from "react-router-dom";
import {ROUTES} from "../../../../../core/utilities/constants/routes.tsx";
import {Active_InActive_Status_Options} from "../../../../../core/utilities/constants/core.constant.ts";

interface StockCategorySetupListHeaderProps {
  searchParam: string;
  status: string;
  onSearchChange: (value: string) => void;
  onActiveFilterChange: (value: string) => void;
}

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

const GstGroupSetupListHeader = ({
                                   searchParam,
                                   status,
                                   onSearchChange,
                                   onActiveFilterChange,
}: StockCategorySetupListHeaderProps) => {
  const navigate = useNavigate();

  const handleStatusSelect = (value: string) => {
    onActiveFilterChange(value);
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
            {CheckRolesAccessForLoggedInUser([STOCK_CATEGORY_ADD_ROLE, ORG_ADMIN_ROLE]) &&(<Button
                onClick={() => {
                    navigate(ROUTES.CREATE_GST_GROUP_SETUP);
                }}
                style={{display: "flex", alignItems: "center", gap: "5px"}}
            >
                Create New<img src={AddCircular} height={28} />
            </Button>)}
        </div>
      </div>
  );
};

export default GstGroupSetupListHeader;