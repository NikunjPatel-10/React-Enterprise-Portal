import {  useSearchParams } from "react-router-dom";
import {
  ArrowDown,
  ExportIcon,
  sort, sortDownArrow, sortUpArrow,
} from "../../../../shared/utilities/assets/shared.assets";
import SearchBar from "../../../../shared/components/Inputs/SearchBar/SearchBar.tsx";
import TableViewToggle from "../../../../shared/components/TableViewToggle/TableViewToggle.tsx";
import React, {useCallback, useEffect, useState} from "react";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";
import {
  Pagination,
  BookSettingsData,
} from "../../models/book-settings.model.ts";
import SelectPopover from "../../../../shared/components/Popover/SelectPopover.tsx";
import BookSettingsDataGrid from "../BookSettingsGrid/BookSettingsGrid.tsx";
import BookSettingsTableView from "../BookSettingsTable/BookSettingsTable.tsx";
import { SortOrder } from "../../../../core/utilities/enums/core.enum.ts";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox.tsx";
import {CommonFlag} from "../../../../core/utilities/enums/core.enum.ts";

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

interface DashBoardBookSettingListProps {
  currentPage: number;
  rowsPerPage: number;
  onPaginationChange?: (pagination: Pagination) => void;

}

const DashBoardBookSettingList: React.FC<DashBoardBookSettingListProps> = ({
  currentPage,
  rowsPerPage,
  onPaginationChange,

  
}) => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read defaults from URL (on initial load / back navigation)
  const defaultStatus = searchParams.get("status") || "ACTIVE";
  const defaultSearch = searchParams.get("search") || "";
  const defaultViewType = searchParams.get("tableview") || "list";
  const defaultImportant = searchParams.get("isImportant") === "true";
  const defaultSort = searchParams.get("sort") || "DESC";
  const [branchData, setBranchData] = useState<BookSettingsData[]>([]);
  const [searchInput, setSearchInput] = useState(defaultSearch);
  const [searchParam, setSearchParam] = useState(defaultSearch);
  const [status, setStatus] = useState(defaultStatus);
  const [viewType, setViewType] = useState(defaultViewType);
  const [sortBy, setSortBy] = useState<string>("updatedAt");
  const [isImportant, setIsImportant] = useState(defaultImportant);
  const [sortDir, setSortDir] = useState<string>(defaultSort);
  const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });

  const sortOptionList = [
    { label: "Created At", value: "createdAt" },
    { label: "Updated At", value: "updatedAt" },
    { label: "Book Name", value: "bookName" },
  ];
   /**
   * When searchParams change (like hitting back button),
   * update local states immediately
   */
   useEffect(() => {
    const urlStatus = searchParams.get("status") || "ACTIVE";
    const urlSearch = searchParams.get("search") || "";
    const urlViewType = searchParams.get("tableview") || "list";
     const urlImportant = searchParams.get("isImportant") === "true";
    const urlSort = searchParams.get("sort") || "DESC";

    setStatus(urlStatus);
    setSearchInput(urlSearch);
    setSearchParam(urlSearch);
    setViewType(urlViewType);
     if (urlImportant !== isImportant) setIsImportant(urlImportant);
    setSortDir(urlSort);
   }, [searchParams]);

   // Derive selected value for highlighting

   const syncFiltersToUrl = (
    status: string,
    search: string,
    tableview: string,
    page: number,
    pageSize: number,
    important: boolean,
    sortDir:string
  ) => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev); 
      newParams.set("status", status);
      newParams.set("search", search);
      newParams.set("tableview", tableview);
      newParams.set("page", String(page));
      newParams.set("pageSize", String(pageSize));
      newParams.set("isImportant", String(important));
      newParams.set("sort", sortDir);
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
        syncFiltersToUrl(status, searchInput , viewType, 1, rowsPerPage,isImportant,sortDir);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput, searchParam, status , viewType, rowsPerPage]);

  useEffect(() => {
    getDashBoardSystemUserListListApi().then((r) => console.log(r));
  }, [
    currentPage,
    rowsPerPage,
    searchParam,
    status,
    sortDir,
    sortBy,
      isImportant
  ]);


  const getDashBoardSystemUserListListApi = async () => {
    try {
      const response = await axiosInstance.post(
        endpoints.bookSetting.getAllBooks,
        {
          isActive: status === "ACTIVE",
          searchParam: searchParam,
          page: currentPage,
          pageSize: rowsPerPage,
          sortDir: sortDir,
          sortBy: sortBy,
          isImportant: isImportant ? CommonFlag.YES : null,
        }
      );
      const res: any = response.data;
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

  const handleStatusSelect = (value: string) => {
    // Ensure only one status is selected at a time
    setStatus(value);
    syncFiltersToUrl(value, searchInput, viewType, 1, rowsPerPage,isImportant,sortDir);
  };

    const handleSortClick = () => {
    const newSort = checked.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC;

    setChecked(prev => ({ ...prev, sort: newSort }));

    syncFiltersToUrl(
      status,
      searchInput,
      viewType,
      1,
      rowsPerPage,
        isImportant,
      newSort,
    );
  };


  const handleImportantChange = useCallback((value: string, checked: boolean) => {
    setIsImportant(checked);
    syncFiltersToUrl(status, searchInput, viewType, 1, rowsPerPage,checked,sortDir);
  }, [syncFiltersToUrl, status, searchInput, viewType, rowsPerPage]);


  const handleSortSelect = (value: string) => {
    setSortBy(value);
  };

  return (
    <div className="">
      <div className="customerList-table-header">
        <div className="table-header-left ">
          <SearchBar
            placeholder="Search here"
            searchValue={searchInput}
            onChange={setSearchInput}
          />
          {viewType === "grid" && (<span className="divider"></span>)}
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
        </div>
        <div className="table-header-right">
          <SelectPopover
            border={true}
            trigger={
                                  <div className="dropdown">
                                    <span>
                                      {Status.find((opt) => opt.value === status)?.label ||
                                        "Status"}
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
          <CheckboxButton
              label="Show marked as important only"
              value="1"
              name="isImportant"
              checked={isImportant}
              onChange={handleImportantChange}
          />
          <span className="divider"></span>
          <TableViewToggle paramKey="tableview" />
          <span className="divider"></span>
          <button className="export-button">
            <img src={ExportIcon} alt="Download" />
          </button>
        </div>
      </div>

      {viewType === "grid" ? (
        <BookSettingsDataGrid
          data={branchData}
          onRefreshApi={getDashBoardSystemUserListListApi}
        />
      ) : (
        <BookSettingsTableView
          data={branchData}
          onRefreshApi={getDashBoardSystemUserListListApi}
          onSortChange={setSortDir}
          setSortBy={setSortBy}
        />
      )}
    </div>
  );
};

export default DashBoardBookSettingList;
