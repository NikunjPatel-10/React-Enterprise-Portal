import { useSearchParams } from "react-router-dom";
import {
  ArrowDown,
  ExportIcon,
  Filter, sortDownArrow, sortUpArrow,
} from "../../../../shared/utilities/assets/shared.assets";
import BranchTableView from "../SystemUserTable/SystemUserTable.tsx";
import BranchDataGrid from "../SystemUserGrid/SystemUserGrid.tsx";
import SearchBar from "../../../../shared/components/Inputs/SearchBar/SearchBar.tsx";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox.tsx";
import TableViewToggle from "../../../../shared/components/TableViewToggle/TableViewToggle.tsx";
import React, { useEffect, useState } from "react";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";
import {
  SystemUserResponse,
  SystemUserData,
  Pagination,
} from "../../models/system-user.model.ts";
import SelectPopover from "../../../../shared/components/Popover/SelectPopover.tsx";
import {
  CommonFlag,
  LayoutType,
  SortOrder,
  UiLabel,
  WorkflowStatus
} from "../../../../core/utilities/enums/core.enum.ts";
import SystemUserFilterDrawer from "../SystemUserFilterDrawer/SystemUserFilterDrawer.tsx";
import { getAllBranch } from "../../../Dashboard-Branch/utilities/services/branch-list.service.ts";

const Status = [
  {
    value: "ACTIVE",
    label: "Active",
  },
  {
    value: "INACTIVE",
    label: "In Active",
  },
];

interface DashBoardBranchListProps {
  currentPage: number;
  rowsPerPage: number;
  onPaginationChange?: (pagination: Pagination) => void;

}

const SystemUserList: React.FC<DashBoardBranchListProps> = ({
  currentPage,
  rowsPerPage,
  onPaginationChange,

}) => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read defaults from URL (on initial load / back navigation)
  const defaultStatus = searchParams.get("status") || WorkflowStatus.ACTIVE;
  const defaultSearch = searchParams.get("search") || "";
  const defaultImportant = searchParams.get("isImportant") === "true";
  const defaultViewType = searchParams.get("tableview") || LayoutType.TABLE_LIST_VIEW;
  const defaultBranchNames = searchParams.get("branchNames") || "";

  // ---State---
  const [isImportant, setIsImportant] = useState(defaultImportant);
  const [branchData, setBranchData] = useState<SystemUserData[]>([]);
  const [searchInput, setSearchInput] = useState(defaultSearch);
  const [searchParam, setSearchParam] = useState(defaultSearch);
  const [status, setStatus] = useState(defaultStatus);
  const [viewType, setViewType] = useState(defaultViewType);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filterBranchNames, setFilterBranchNames] = useState<string>(defaultBranchNames);
  const [branchList, setBranchList] = useState<{ displayValue: string; displayName: string }[]>([]);
  const [sortBy, setSortBy] = useState("updatedAt");
  const [sortDir, setSortDir] = useState<"ASC" | "DESC">("DESC");
  const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });

  const sortOptionList = [
    { label: "Created At", value: "createdAt" },
    { label: "Updated At", value: "updatedAt" },
    { label: "Name", value: "displayName" },
  ];

  useEffect(() => {
    if(sidebarOpen){
    getAllBranchDDl();
    }
  }, [sidebarOpen]);


  /**
  * When searchParams change (like hitting back button),
  * update local states immediately
  */
  useEffect(() => {
    const urlStatus = searchParams.get("status") || "ACTIVE";
    const urlSearch = searchParams.get("search") || "";
    const urlImportant = searchParams.get("isImportant") === "true";
    const urlViewType = searchParams.get("tableview") || "list";

    setStatus(urlStatus);
    setSearchInput(urlSearch);
    setSearchParam(urlSearch);
    setIsImportant(urlImportant);
    setViewType(urlViewType);
  }, [searchParams]);

  // Derive selected value for highlighting

  const syncFiltersToUrl = (
    status: string,
    search: string,
    important: boolean,
    tableview: string,
    page: number,
    pageSize: number,
    branchNames: string,
  ) => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      newParams.set("status", status);
      newParams.set("search", search);
      newParams.set("isImportant", String(important));
      newParams.set("tableview", tableview);
      newParams.set("page", String(page));
      newParams.set("pageSize", String(pageSize));
      newParams.set("branchNames", branchNames);
      return newParams;
    });
  };


  /**
   * Debounce searchInput → searchParam when typing
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== searchParam) {
        setSearchParam(searchInput);
        syncFiltersToUrl(status, searchInput, isImportant, viewType, 1, rowsPerPage, filterBranchNames);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput, searchParam, status, isImportant, viewType, rowsPerPage]);


  // Calculate derived values outside of fetchCustomers to reduce dependencies
  const branchId = React.useMemo(() =>
    branchList.find((b) => b.displayName === filterBranchNames)?.displayValue || "",
    [branchList, filterBranchNames]);




  const getAllBranchDDl = async () => {
    try {
      const response = await getAllBranch();
      const res = response.data;
      if (res.rcode === 200) {
        setBranchList(res.rdata || []);
      }
    } catch (error) {
      console.error("Error fetching ownership data:", error);
    }
  };

  const getDashBoardSystemUserListListApi = async () => {
    try {
      const response = await axiosInstance.post<SystemUserResponse>(
        endpoints.dashboardSystemUser.dashboardSystemUserList,
        {
          activeStatus: status,
          isImportant: isImportant ? CommonFlag.YES : null,
          searchParam: searchParam,
          page: currentPage,
          pageSize: rowsPerPage,
          branchId: branchId,
          departmentId: "",
          designationId: "",
          createdBy: "",
          sortBy: sortBy,
          sortDir: sortDir,
        }
      );
      const res: SystemUserResponse = response.data;
      if (res.rcode === 200) {
        if (res.rdata) {
          setBranchData(res.rdata);
        }
        if (res.pagination) {
          if (onPaginationChange) {
            onPaginationChange(res.pagination);
          }
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getDashBoardSystemUserListListApi();
  }, [
    currentPage,
    rowsPerPage,
    searchParam,
    status,
    isImportant,
    branchId,
    sortBy,
    sortDir
  ]);



  const handleStatusSelect = (value: string) => {
    setStatus(value);
    syncFiltersToUrl(value, searchInput, isImportant, viewType, 1, rowsPerPage, filterBranchNames);
  };

  const handleImportantChange = (value: string, checked: boolean) => {
    setIsImportant(checked);
    syncFiltersToUrl(status, searchInput, checked, viewType, 1, rowsPerPage, filterBranchNames);
  };

  const handleApplyFilters = (filters: { branchNames: string}) => {
    console.log("filters",filters)
    setFilterBranchNames(filters.branchNames);
    syncFiltersToUrl(status, searchInput, isImportant, viewType, 1, rowsPerPage, filters.branchNames);
  };

  const handleSortClick = () => {
    const newSort = checked.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC;

    setChecked(prev => ({ ...prev, sort: newSort }));
    setSortDir(newSort)
  };

  const handleSortSelect = (value: string) => {
    setSortBy(value);
  };

  return (
    <div className="">
      <div className="customerList-dashboard-table-header">
        <div className="table-header-left ">
          <SearchBar
            placeholder="Search here"
            searchValue={searchInput}
            onChange={setSearchInput}
          />
          <span className="divider"></span>
          <button className="icon-button" title="Filter" onClick={() => setSidebarOpen(true)}>
            <img src={Filter} />
          </button>
          <span className="divider"></span>

          {viewType === "grid" && (<div style={{display: 'flex', alignItems: 'center'}}>
            <button className="icon-button" style={{marginRight: '15px'}} title="Filter" onClick={handleSortClick}>
              <img
                  src={checked.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                  height={25}
                  alt="Sort"/>
            </button>
            <SelectPopover
                border={true}
                trigger={
                  <div className="dropdown">
              <span>
                {sortBy
                    ? sortOptionList.find((opt) => opt.value === sortBy)?.label
                    : "Status"}
              </span>
                    <span className="dropdown-arrow">
                <img src={ArrowDown} alt="Dropdown"/>
              </span>
                  </div>
                }
                position="left"
                options={sortOptionList}
                onSelect={handleSortSelect}
                selectedValue={sortBy}
            />
          </div>)}
          {sidebarOpen && (<SystemUserFilterDrawer
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            onApplyFilters={handleApplyFilters}
            branchId={branchId}
            branchList={branchList}
          />)}
        </div>
        <div className="table-header-right">
          <SelectPopover
            border={true}
            trigger={
              <div className="dropdown">
                <span>
                  {Status.find((opt) => opt.value === status)?.label ||
                    UiLabel.STATUS}
                </span>
                <span className="dropdown-arrow">
                  <img src={ArrowDown} alt="Dropdown" />
                </span>
              </div>
            }
            position="left"
            options={Status}
            onSelect={handleStatusSelect}
            selectedValue={status}
          />
          <span className="divider"></span>
        <div className="important-checkbox">   
            <CheckboxButton
            label="Show marked as important only"
            value="1"
            name="isImportant"
            checked={isImportant}
            onChange={handleImportantChange}
          />
          </div>
          <span className="divider"></span>
          <TableViewToggle paramKey="tableview" />
          <span className="divider"></span>
          <button className="export-button">
            <img src={ExportIcon} alt="Download" />
          </button>
        </div>
      </div>

      {viewType === "grid" ? (
        <BranchDataGrid
          data={branchData}
          onRefreshApi={getDashBoardSystemUserListListApi}
        />
      ) : (
        <BranchTableView
          data={branchData}
          onRefreshApi={getDashBoardSystemUserListListApi}
           onSortChange={setSortDir}
          setSortBy={setSortBy}
        />
      )}
    </div>
  );
};

export default SystemUserList;
