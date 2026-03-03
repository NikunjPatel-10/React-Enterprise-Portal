import { useCallback, useState } from "react";
import CheckboxButton from "../../../../../shared/components/CheckBox/CheckBox";
import "./CategoryListHeader.css";
import {
  AddCircular,
  ArrowDown,
  Filter,
  sort,
} from "../../../../../shared/utilities/assets/shared.assets";
import SearchBar from "../../../../../shared/components/Inputs/SearchBar/SearchBar";

import { STRINGS } from "../../../../../core/utilities/constants/strings.tsx";
import { CheckRolesAccessForLoggedInUser, UNIT_ADD_ROLE, ORG_ADMIN_ROLE } from "../../../../../core/components/routes/RoleConstants.ts";
import Button from "../../../../../shared/components/Buttons/Button.tsx";
import { useNavigate } from "react-router-dom";
import { Active_InActive_Status_Options, selectStatusOptionsForFilter } from "../../../../../core/utilities/constants/core.constant.ts";
import SelectPopover from "../../../../../shared/components/Popover/SelectPopover.tsx";
import { ROUTES } from "../../../../../core/utilities/constants/routes.tsx";


interface CategoryListHeaderProps {
  searchParam: string;
  status: string; 
  onSearchChange: (value: string) => void;
  onActiveFilterChange: (value: string) => void;
  setIsImportant: any;
  isImportant: any;
}


const CategoryListHeader = ({setIsImportant,isImportant,status,searchParam,onSearchChange,onActiveFilterChange}:CategoryListHeaderProps) => {
  const navigate = useNavigate()

  const handleStatusSelect = (value: string) => {
    onActiveFilterChange(value);
  };


    const handleImportantChange = useCallback((value: string, checked: boolean) => {
      setIsImportant(checked);
    }, []);

  return (
    <div className="categoryList-table-header">
      <div className="table-header-left ">
        <SearchBar
          placeholder={STRINGS.SEARCH_HERE}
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
     
        {CheckRolesAccessForLoggedInUser([ ORG_ADMIN_ROLE]) && (
          <Button
            onClick={() => navigate(ROUTES.CREATE_CATEGORY)}
            style={{ display: "flex", alignItems: "center", gap: "5px" }}
          >
            Create New <img src={AddCircular} height={28} />
          </Button>
        )}
      </div>
     
    </div>
  );
};

export default CategoryListHeader;
