import React, {useCallback, useEffect, useState} from "react";
import "./HsnSacListHeader.css";
import {
  AddCircular,
  ArrowDown,
} from "../../../../../shared/utilities/assets/shared.assets";
import SearchBar from "../../../../../shared/components/Inputs/SearchBar/SearchBar";
import SelectPopover from "../../../../../shared/components/Popover/SelectPopover";
import axiosInstance, { endpoints } from "../../../../../utils/axios";
import { useNavigate } from "react-router-dom";
import Button from "../../../../../shared/components/Buttons/Button";
import {
  CheckRolesAccessForLoggedInUser,
  ORG_ADMIN_ROLE,
  HSN_SAC_CODE_ADD_ROLE,
} from "../../../../../core/components/routes/RoleConstants";
import {ROUTES} from "../../../../../core/utilities/constants/routes.tsx";
import CheckboxButton from "../../../../../shared/components/CheckBox/CheckBox.tsx";

const Status = [
  { value: "Active", label: "Active" },
  { value: "InActive", label: "In Active" },
];

const HSN_SAC_Options = [
  { value: "HSN", label: "HSN" },
  { value: "SAC", label: "SAC" },
];

interface HsnSacHeaderProps {
  searchParam: string;
  isActive: boolean;
  gstGroupId: string | null;
  type: string;
  onSearchChange: (value: string) => void;
  onActiveFilterChange: (value: boolean) => void;
  onGstGroupFilterChange: (value: string | null) => void;
  onTypeFilterChange: (value: string) => void;
  setIsImportant: any;
  isImportant: any;
}

const HsnSacHeader = ({
  searchParam,
  isActive,
  gstGroupId,
  type,
  onSearchChange,
  onActiveFilterChange,
  onGstGroupFilterChange,
  onTypeFilterChange,
                        setIsImportant,
                        isImportant,
}: HsnSacHeaderProps) => {
  const [gstGroupOptions, setGstGroupOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const navigate = useNavigate();

  // Fetch GST group options
  // useEffect(() => {
    const getAllGstGroupData = async () => {
      try {
        const response = await axiosInstance.get(
          `${endpoints.gstGroups.ddl}?page=1&pageSize=10&isActive=true`
        );
        const res = response.data;
        if (res.rcode === 200 && res.rdata) {
          const responseData = res.rdata.map((item: any) => ({
            label: item.displayName,
            value: item.displayValue,
          }));
          setGstGroupOptions([{ value: "", label: "All GST Groups" },...responseData]);
        }
      } catch (error) {
        console.error("Error fetching GST group data:", error);
      }
    };
    // getAllGstGroupData();
  // }, []);

  const handleStatusSelect = (value: string) => {
    onActiveFilterChange(value === "Active");
  };

  const handleGstGroupSelect = (value: string) => {
    onGstGroupFilterChange(value || null);
  };

  const handleTypeSelect = (value: string) => {
    onTypeFilterChange(value);
  };

  // Get label for selected GST group
  const selectedGstGroupLabel =
    gstGroupOptions.find((opt) => opt.value === gstGroupId)?.label || "GST Group";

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
          aria-label="Search HSN/SAC codes"
        />
      </div>
      <div className="table-header-right">
        {/* Status Filter */}
        <SelectPopover
          border={true}
          trigger={
            <div className="dropdown">
              <span>{isActive ? "Active" : "In Active"}</span>
              <span className="dropdown-arrow">
                <img src={ArrowDown} alt="Dropdown" />
              </span>
            </div>
          }
          position="left"
          options={Status}
          onSelect={handleStatusSelect}
          selectedValue={isActive ? "Active" : "InActive"}
        />
        <span className="divider"></span>
        {/* GST Group Filter */}
        <SelectPopover
          border={true}
          trigger={
            <div className="dropdown"
            onClick={async () => {
              if (gstGroupOptions.length === 0) {
                await getAllGstGroupData(); 
              }
            }}
            >
              <span>{selectedGstGroupLabel}</span>
              <span className="dropdown-arrow">
                <img src={ArrowDown} alt="Dropdown" />
              </span>
            </div>
          }
          position="left"
          options={gstGroupOptions}
          onSelect={handleGstGroupSelect}
          selectedValue={gstGroupId || ""}
        />
        <span className="divider"></span>
        {/* Type Filter */}
        <SelectPopover
          border={true}
          trigger={
            <div className="dropdown">
              <span>{type}</span>
              <span className="dropdown-arrow">
                <img src={ArrowDown} alt="Dropdown" />
              </span>
            </div>
          }
          position="left"
          options={HSN_SAC_Options}
          onSelect={handleTypeSelect}
          selectedValue={type}
          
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

        {CheckRolesAccessForLoggedInUser([HSN_SAC_CODE_ADD_ROLE, ORG_ADMIN_ROLE]) && (
          <Button
            onClick={() => navigate(ROUTES.CREATE_HSN_SAC)}
            style={{ display: "flex", alignItems: "center", gap: "5px" }}
          >
            Create New <img src={AddCircular} height={28} />
          </Button>
        )}
      </div>
    </div>
  );
};

export default HsnSacHeader;