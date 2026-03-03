import { useState } from "react";
import "./GstCategorySetupListHeader.css";
import {
  AddCircular,
  ArrowDown,
} from "../../../../../shared/utilities/assets/shared.assets";
import SearchBar from "../../../../../shared/components/Inputs/SearchBar/SearchBar";
import SelectPopover from "../../../../../shared/components/Popover/SelectPopover";
import Button from "../../../../../shared/components/Buttons/Button";
import { Navigate, useNavigate } from "react-router-dom";
import {
  CheckRolesAccessForLoggedInUser,
  GST_CATEGORY_ADD_ROLE,
  ORG_ADMIN_ROLE,
} from "../../../../../core/components/routes/RoleConstants";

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
interface StockCategorySetupListHeaderProps {
  onSearchChange: (search: string) => void;
  onStatusChange: (isActive: boolean) => void;
}

const GstCategorySetupListHeader = ({
  onSearchChange,
  onStatusChange,
}: StockCategorySetupListHeaderProps) => {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("Active");

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    onSearchChange(value);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    onStatusChange(value === "Active");
    console.log("Selected status:", value); // Debug log
  };

  const AddCustomerHandler = async () => {
    navigate("/gst-category-setup/create-gst-category-setup");
  };
  return (
    <div className="customerList-table-header">
      <div className="table-header-left">
        <SearchBar
          placeholder="Search"
          searchValue={searchValue}
          onChange={handleSearchChange}
        />
      </div>
      <div className="table-header-right">
        <SelectPopover
          border={true}
          trigger={
            <div className="dropdown">
              <span> {statusFilter
          ? Status.find(opt => opt.value === statusFilter)?.label
          : "Status"}</span>
              <span className="dropdown-arrow">
                <img src={ArrowDown} alt="Dropdown" />
              </span>
            </div>
          }
          position="left"
          options={Status}
          onSelect={handleStatusChange}
          selectedValue={statusFilter} // Pass the selected value for highlighting
        />
        {/* <Button
          onClick={AddCustomerHandler}
          style={{ display: "flex", alignItems: "center", gap: "5px" }}
        >
          Add GST Category
        </Button> */}
        {CheckRolesAccessForLoggedInUser([
          GST_CATEGORY_ADD_ROLE,
          ORG_ADMIN_ROLE,
        ]) && (
          <Button
            onClick={() => navigate("/gst-category-setup/create-gst-category-setup")}
            style={{ display: "flex", alignItems: "center", gap: "5px" }}
          >
            Create New <img src={AddCircular} alt="Add" />
          </Button>
        )}
      </div>
    </div>
  );
};

export default GstCategorySetupListHeader;
