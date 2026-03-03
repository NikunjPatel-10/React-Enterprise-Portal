import React, { useEffect, useMemo, useState } from "react";
import "./JvList.css";
import { useSearchParams } from "react-router-dom";

import {
  ArrowDown,
  ExportIcon,
  Filter, sortDownArrow, sortUpArrow,
} from "../../../../shared/utilities/assets/shared.assets";
import SearchBar from "../../../../shared/components/Inputs/SearchBar/SearchBar.tsx";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox.tsx";
import TableViewToggle from "../../../../shared/components/TableViewToggle/TableViewToggle.tsx";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";
import { CustomerResponse, Pagination } from "../../models/Jv.model.ts";
import JvTable from "../JvTable/JvTable.tsx";
import JvGrid from "../JvGrid/JvGrid.tsx";
import {CommonFlag, SortOrder, WorkflowStatus} from "../../../../core/utilities/enums/core.enum.ts";
import JvFilterDrawer from "../JvFilterDrawer/JvFilterDrawer.tsx";
import { selectStatusOptionsForFilter } from "../../../../core/utilities/constants/core.constant.ts";
import StatusSelectPopover from "../../../../shared/components/StatusSelectPopover/StatusSelectPopover.tsx";
import { getSystemUser } from "../../../../shared/utilities/services/shared.service.ts";
import SelectPopover from "../../../../shared/components/Popover/SelectPopover.tsx";

interface JvListProps {
  currentPage: number;
  rowsPerPage: number;
  onPaginationChange?: (pagination: Pagination) => void;
}

const JvList: React.FC<JvListProps> = ({
  currentPage,
  rowsPerPage,
  onPaginationChange,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();

  /** Default Params from URL */
  const defaultStatus = searchParams.get("status") || WorkflowStatus.APPROVED;
  const defaultSearch = searchParams.get("search") || "";
  const defaultImportant = searchParams.get("isImportant") === "true";
  const defaultViewType = searchParams.get("tableview") || "list";
  const defaultCreatedByName = searchParams.get("createdByName") || "";

  const [systemUsers, setSystemUsers] = useState<{ userId: string; name: string }[]>([]);
  const [searchInput, setSearchInput] = useState(defaultSearch);
  const [searchParam, setSearchParam] = useState(defaultSearch);
  const [status, setStatus] = useState(defaultStatus);
  const [isImportant, setIsImportant] = useState(defaultImportant);
  const [viewType, setViewType] = useState(defaultViewType);
  const [sortBy, setSortBy] = useState("updatedAt");
  const [sortDir, setSortDir] = useState<"ASC" | "DESC">("DESC");
  const [customerData, setCustomerData] = useState<any[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /** Filter states */
  const [filterCreatedByName, setFilterCreatedByName] = useState(defaultCreatedByName);
  const [filterLedgerAccountId, setFilterLedgerAccountId] = useState(searchParams.get("ledgerAccountId") || "");
  const [srNo, setSrNo] = useState(searchParams.get("srNo") || "");
  const [narration, setNarration] = useState(searchParams.get("narration") || "");
  const [startAmount, setStartAmount] = useState(searchParams.get("startAmount") || "");
  const [endAmount, setEndAmount] = useState(searchParams.get("endAmount") || "");
  const [startDate, setStartDate] = useState(searchParams.get("startDate") || "");
  const [endDate, setEndDate] = useState(searchParams.get("endDate") || "");
  const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });

  const sortOptionList = [
    { label: "Created At", value: "createdAt" },
    { label: "Updated At", value: "updatedAt" },
    { label: "Journal Date", value: "journalDate" },
  ];

  /** Fetch system users */
  useEffect(() => {
    if (sidebarOpen) {
      const fetchUsers = async () => {
        try {
          const payload = { searchText: "", page: 1, size: 30 };
          const response = await getSystemUser(payload);
          const res = response.data;
          if (res.rcode === 200 && res.rdata) {
            setSystemUsers(res.rdata);
          }
        } catch (error) {
          console.error("Error fetching system users:", error);
        }
      };
      fetchUsers();
    }
  }, [sidebarOpen]);

  /** Update local state when URL params change */
  useEffect(() => {
    const urlStatus = searchParams.get("status") || WorkflowStatus.APPROVED;
    const urlSearch = searchParams.get("search") || "";
    const urlImportant = searchParams.get("isImportant") === "true";
    const urlViewType = searchParams.get("tableview") || "list";
    const urlCreatedByName = searchParams.get("createdByName") || "";
    const ledgerAccountId = searchParams.get("ledgerAccountId") || "";
    const srNo = searchParams.get("srNo") || "";
    const narration = searchParams.get("narration") || "";
    const startAmount = searchParams.get("startAmount") || "";
    const endAmount = searchParams.get("endAmount") || "";
    const startDate = searchParams.get("startDate") || "";
    const endDate = searchParams.get("endDate") || "";

    setStatus(urlStatus);
    setSearchInput(urlSearch);
    setSearchParam(urlSearch);
    setIsImportant(urlImportant);
    setViewType(urlViewType);
    setFilterCreatedByName(urlCreatedByName);
    setFilterLedgerAccountId(ledgerAccountId);
    setSrNo(srNo);
    setNarration(narration);
    setStartAmount(startAmount);
    setEndAmount(endAmount);
    setStartDate(startDate);
    setEndDate(endDate);
  }, [searchParams]);

  /** Debounce search input */
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== searchParam) {
        setSearchParam(searchInput);
        syncFiltersToUrl(status, searchInput, isImportant, viewType, 1, rowsPerPage, filterCreatedByName, filterLedgerAccountId, srNo, narration, startDate, endDate, startAmount, endAmount);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput, searchParam, status, isImportant, viewType, rowsPerPage, filterCreatedByName, filterLedgerAccountId, srNo, narration, startDate, endDate, startAmount, endAmount]);

  /** Derived: CreatedById */
  const createdById = useMemo(
    () => systemUsers.find((u) => u.name === filterCreatedByName)?.userId || "",
    [systemUsers, filterCreatedByName]
  );

  /** Fetch Journal Entries */
  const fetchJvEntries = async () => {
    try {
      const response = await axiosInstance.post<CustomerResponse>(
        endpoints.jvFormApis.journalList,
        {
          status: status === WorkflowStatus.APPROVED ? WorkflowStatus.APPROVED : WorkflowStatus.DRAFT,
          isImportant: isImportant ? CommonFlag.YES : null,
          searchParam: narration || searchParam,
          serialNo: srNo,
          sortBy,
          sortDir,
          page: currentPage,
          pageSize: rowsPerPage,
          createdBy: createdById,
          requestedStatus: status === WorkflowStatus.APPROVED ? "" : status,
          approvedId: "",
          financialYearId: null,
          minAmount: startAmount || "",
          maxAmount: endAmount || "",
          journalEntryDateFrom: startDate === "undefined" ? "" : startDate,
          journalEntryDateTo: endDate === "undefined" ? "" : endDate,
          ledgerAccountId: filterLedgerAccountId || "",
        }
      );

      const res = response.data;
      if (res.rcode === 200) {
        setCustomerData(res.rdata || []);
        if (res.pagination && onPaginationChange) {
          onPaginationChange(res.pagination);
        }
      }
    } catch (error) {
      console.error("Error fetching journal entries:", error);
    }
  };

  /** Auto fetch entries when dependencies change */
  useEffect(() => {
    fetchJvEntries();
  }, [
    status,
    isImportant,
    searchParam,
    sortBy,
    sortDir,
    currentPage,
    rowsPerPage,
    createdById,
    filterLedgerAccountId,
    srNo,
    narration,
    startAmount,
    endAmount,
    startDate,
    endDate,
  ]);


  /** Sync state → URL */
  const syncFiltersToUrl = (
    status: string,
    search: string,
    important: boolean,
    tableview: string,
    page: number,
    pageSize: number,
    createdByName: string,
    ledgerAccountId: string,
    srNo: string,
    narration: string,
    startDate: string,
    endDate: string,
    startAmount: string,
    endAmount: string,
  ) => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      newParams.set("status", status);
      newParams.set("search", search);
      newParams.set("isImportant", String(important));
      newParams.set("tableview", tableview);
      newParams.set("page", String(page));
      newParams.set("pageSize", String(pageSize));
      newParams.set("createdByName", createdByName);
      newParams.set("ledgerAccountId", ledgerAccountId);
      newParams.set("srNo", srNo);
      newParams.set("narration", narration);
      newParams.set("startDate", startDate);
      newParams.set("endDate", endDate);
      newParams.set("startAmount", startAmount);
      newParams.set("endAmount", endAmount);
      return newParams;
    });
  };

  /** Event handlers */
  const handleStatusSelect = (value: string) => {
    setStatus(value);
    syncFiltersToUrl(value, searchInput, isImportant, viewType, 1, rowsPerPage, filterCreatedByName, filterLedgerAccountId, srNo, narration, startDate, endDate, startAmount, endAmount);
  };

  const handleImportantChange = (_: string, checked: boolean) => {
    setIsImportant(checked);
    syncFiltersToUrl(status, searchInput, checked, viewType, 1, rowsPerPage, filterCreatedByName, filterLedgerAccountId, srNo, narration, startDate, endDate, startAmount, endAmount);
  };

  const handleApplyFilters = (filters: {
    createdByName: string;
    ledgerAccountId?: string;
    narration?: string;
    srNo?: string;
    startAmount?: number | string;
    endAmount?: number | string;
    startDate?: string;
    endDate?: string;
  }) => {
    setFilterCreatedByName(filters.createdByName);
    setFilterLedgerAccountId(filters.ledgerAccountId || "");
    setSrNo(filters.srNo || "");
    setNarration(filters.narration || "");
    setStartAmount(filters.startAmount || "");
    setEndAmount(filters.endAmount || "");
    setStartDate(filters.startDate || "");
    setEndDate(filters.endDate || "");
    syncFiltersToUrl(status, searchInput, isImportant, viewType, 1, rowsPerPage, filters.createdByName, filters.ledgerAccountId || "", filters.srNo, filters.narration, filters.startDate, filters.endDate, filters.startAmount, filters.endAmount);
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
    <div className="jv-list-container">
      {/* Header */}
      <div className="customerList-dashboard-table-header">
        <div className="table-header-left">
          <SearchBar placeholder="Search here" searchValue={searchInput} onChange={setSearchInput} />
          <span className="divider"></span>

          <button className="icon-button" title="Filter" onClick={() => setSidebarOpen(true)}>
            <img src={Filter} alt="Filter" />
          </button>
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

          {sidebarOpen && (
            <JvFilterDrawer
              isOpen={sidebarOpen}
              onClose={() => setSidebarOpen(false)}
              onApplyFilters={handleApplyFilters}
              createdById={createdById}
              initialFilters={{
                createdByName: filterCreatedByName,
                ledgerAccountId: filterLedgerAccountId,
                srNo,
                narration,
                startAmount,
                endAmount,
                startDate,
                endDate,
              }}
              systemUsersData={systemUsers}
            />
          )}
        </div>

        <div className="table-header-right">
          <StatusSelectPopover
            border
            trigger={
              <div className="dropdown" title="Status Filter">
                <span style={{ maxWidth: "90px", minWidth: "90px" }}>
                  {selectStatusOptionsForFilter.find((opt) => opt.value === status)?.label || "Status"}
                </span>
                <span className="dropdown-arrow">
                  <img src={ArrowDown} alt="Dropdown" />
                </span>
              </div>
            }
            position="left"
            options={selectStatusOptionsForFilter}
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

          <button className="export-button" title="Export">
            <img src={ExportIcon} alt="Export" />
          </button>
        </div>
      </div>

      {/* Content */}
      {viewType === "grid" ? (
        <JvGrid data={customerData} onRefreshApi={fetchJvEntries} />
      ) : (
        <JvTable
          data={customerData}
          setSortBy={setSortBy}
          onSortChange={setSortDir}
          onRefreshApi={fetchJvEntries}
        />
      )}
    </div>
  );
};

export default JvList;