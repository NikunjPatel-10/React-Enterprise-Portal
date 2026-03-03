
import "./OpeningBalanceListHeader.css";

import SearchBar from "../../../../../shared/components/Inputs/SearchBar/SearchBar";

import { useNavigate } from "react-router-dom";

import CheckboxButton from "../../../../../shared/components/CheckBox/CheckBox";

interface OpeningBalanceListHeaderProps {
  searchParam: string;
  status: string;
  onSearchChange: (value: string) => void;
  onActiveFilterChange: (value: string) => void;

  // NEW: Checkbox control
  excludeZeroAmount: boolean;
  onExcludeZeroAmountChange: (checked: boolean) => void;
  excludeZeroBills: boolean;
  onExcludeZeroBillsChange: (checked: boolean) => void;
}

const OpeningBalanceListHeader = ({
  searchParam,
  status,
  onSearchChange,
  onActiveFilterChange,
  excludeZeroAmount,
  onExcludeZeroAmountChange,
  excludeZeroBills,
  onExcludeZeroBillsChange,
}: OpeningBalanceListHeaderProps) => {
  const navigate = useNavigate();

  const handleStatusSelect = (value: string) => {
    onActiveFilterChange(value);
  };

  return (
    <div className="customerList-table-header">
      <div className="table-header-left">
        <div>
          <SearchBar
            placeholder="Search"
            searchValue={searchParam}
            onChange={onSearchChange}
          />
        </div>
        <span className="divider"></span>

       <CheckboxButton
          name="excludeZeroAmount"
          label="Exclude 0 amount"
          value="excludeZeroAmount"               
          checked={excludeZeroAmount}
          onChange={(_value, checked) => onExcludeZeroAmountChange(checked)}
        />
           <span className="divider"></span>
        <CheckboxButton
          name="excludeZeroBills"
          label="Exclude 0 bills"
          value="excludeZeroBills"                
          checked={excludeZeroBills}
          onChange={(_value, checked) => onExcludeZeroBillsChange(checked)}
        />
      </div>
    </div>
  );
};

export default OpeningBalanceListHeader;