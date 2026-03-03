import {useSearchParams} from "react-router-dom";
import {
    ArrowDown,
    ExportIcon, Filter, InfoCircle,
    sort, sortDownArrow, sortUpArrow,
} from "../../../../shared/utilities/assets/shared.assets";
import SearchBar from "../../../../shared/components/Inputs/SearchBar/SearchBar.tsx";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox.tsx";
import TableViewToggle from "../../../../shared/components/TableViewToggle/TableViewToggle.tsx";
import React, {useEffect, useState} from "react";
import axiosInstance, {endpoints} from "../../../../utils/axios.ts";
import {
    VendorResponse,
    VendorData,
    Pagination,
} from "./../../models/vendor.model.ts";
import VendorTable from "../VendorTable/VendorTable.tsx";
import VendorGrid from "../VendorGrid/VendorGrid.tsx";
import {
    CommonFlag,
    LayoutType,
    SortOrder,
    UiLabel,
    WorkflowStatus
} from "../../../../core/utilities/enums/core.enum.ts";
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";
import Tooltip from "../../../../shared/components/Tooltip/Tooltip.tsx";
import VendorFilterDrawer from "../VendorFilterDrawer/VendorFilterDrawer.tsx";
import {selectStatusOptionsForFilter} from "../../../../core/utilities/constants/core.constant.ts";
import StatusSelectPopover from "../../../../shared/components/StatusSelectPopover/StatusSelectPopover.tsx";
import CommonSearchableSelect
    from "../../../../shared/components/Inputs/CommonSearchableSelectInput/CommonSearchableSelect.tsx";
import SelectPopover from "../../../../shared/components/Popover/SelectPopover.tsx";

interface DashBoardBranchListProps {
    currentPage: number;
    rowsPerPage: number;
    onPaginationChange?: (pagination: Pagination) => void;
}

const VendorList: React.FC<DashBoardBranchListProps> = ({
                                                            currentPage,
                                                            rowsPerPage,
                                                            onPaginationChange,

                                                        }) => {
    const [searchParams, setSearchParams] = useSearchParams();

    // --- Read defaults from URL ---
    const defaultViewType = searchParams.get("tableview") || LayoutType.TABLE_LIST_VIEW
    const defaultStatus = searchParams.get("status") || WorkflowStatus.APPROVED;
    const defaultSearch = searchParams.get("search") || "";
    const defaultImportant = searchParams.get("isImportant") === "true";
    const defaultBranchId = searchParams.get("branchId") || "";
    const defaultCreatedById = searchParams.get("createdById") || "";
    const defaultSort = searchParams.get("sort") || "DESC";
    const [approvedId, setApprovedId] = useState(
        searchParams.get("approvedId") || ""
    );
    const [selectedBranch, setSelectedBranch] = useState('');
    const [isImportant, setIsImportant] = useState(defaultImportant); // State for isImportant filter
    const [vendorData, setVendorData] = useState<VendorData[]>([]);
    const [searchInput, setSearchInput] = useState(defaultSearch);
    const [searchParam, setSearchParam] = useState(defaultSearch);
    const [status, setStatus] = useState(defaultStatus);
    const [sortBy, setSortBy] = useState<string>("updatedAt");
    const [sortDir, setSortDir] = useState<string>(defaultSort);
    const [viewType, setViewType] = useState(defaultViewType);
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [filterBranchId, setFilterBranchId] = useState<string>(defaultBranchId);
    const [filterCreatedById, setFilterCreatedById] = useState<string>(defaultCreatedById);
    const [checked, setChecked] = useState<{ sort: string }>({sort: SortOrder.DESC});
    const sortOptionList = [
        {label: "Created At", value: "createdAt"},
        {label: "Updated At", value: "updatedAt"},
        {label: "Nick Name", value: "nickName"},
        {label: "Legal Name", value: "legalName"},
    ];


    useEffect(() => {
        const urlStatus = searchParams.get("status") || WorkflowStatus.APPROVED;
        const urlSearch = searchParams.get("search") || "";
        const urlImportant = searchParams.get("isImportant") === "true";
        const urlViewType = searchParams.get("tableview") || "list";
        const urlBranchId = searchParams.get("branchId") || "";
        const urlCreatedById = searchParams.get("createdById") || "";
        const urlSort = searchParams.get("sort") || "DESC";
        const urlApprovedId = searchParams.get("approvedId") || "";


        setStatus(urlStatus);
        setSearchInput(urlSearch);
        setSearchParam(urlSearch);
        setIsImportant(urlImportant);
        setViewType(urlViewType);
        setFilterBranchId(urlBranchId);
        setFilterCreatedById(urlCreatedById);
        setSortDir(urlSort);
        setApprovedId(urlApprovedId)
    }, [searchParams]);


    // Debounce search value to prevent too many API calls
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchInput !== searchParam) {
                setSearchParam(searchInput);
                syncFiltersToUrl(status, searchInput, isImportant, viewType, 1, rowsPerPage, filterBranchId, filterCreatedById, sortDir, approvedId);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [searchInput, searchParam, status, isImportant, viewType, rowsPerPage, filterBranchId, filterCreatedById]);

    const fetchVendors = async () => {
        try {
            const response = await axiosInstance.post<VendorResponse>(
                endpoints.dashboardVendor.dashboardVendorList,
                {
                    status: status === WorkflowStatus.APPROVED ? WorkflowStatus.APPROVED : WorkflowStatus.DRAFT,
                    isActive: "",
                    isImportant: isImportant ? CommonFlag.YES : null,
                    searchParam: searchParam,
                    sortBy,
                    sortDir,
                    page: currentPage,
                    pageSize: rowsPerPage,
                    branchId: filterBranchId || "",
                    createdBy: filterCreatedById || "",
                    requestedStatus: status === WorkflowStatus.APPROVED ? "" : status,
                    approvedId: approvedId,
                }
            );
            const res = response.data;
            if (res.rcode === 200) {
                setVendorData(res.rdata || []);
                if (res.pagination && onPaginationChange) {
                    onPaginationChange(res.pagination);
                }
            }
        } catch (error) {
            console.error("Error fetching customers:", error);
        }
    };

    useEffect(() => {
        fetchVendors();
    }, [selectedBranch, status, isImportant, searchParam, sortBy, sortDir, currentPage, rowsPerPage, filterBranchId, filterCreatedById, approvedId]);


    const handleStatusSelect = (value: string) => {
        if (value === WorkflowStatus.APPROVED) {
            setSelectedBranch('');
            setApprovedId("");
            syncFiltersToUrl(value, searchInput, isImportant, viewType, 1, rowsPerPage, filterBranchId, filterCreatedById, sortDir, approvedId);
        }
        setStatus(value);
        syncFiltersToUrl(value, searchInput, isImportant, viewType, 1, rowsPerPage, filterBranchId, filterCreatedById, sortDir, approvedId);
    };

    const handleImportantChange = (value: string, checked: boolean) => {
        setIsImportant(checked);
        syncFiltersToUrl(status, searchInput, checked, viewType, 1, rowsPerPage, filterBranchId, filterCreatedById, sortDir, approvedId);
    };

    const handleApplyFilters = (filters: { branchId: string; createdById: string }) => {
        setFilterBranchId(filters.branchId);
        setFilterCreatedById(filters.createdById);
        syncFiltersToUrl(status, searchInput, isImportant, viewType, 1, rowsPerPage, filters.branchId, filters.createdById, sortDir, approvedId);
    };

    const handleSortClick = () => {
        const newSort = checked.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC;

        setChecked(prev => ({...prev, sort: newSort}));

        syncFiltersToUrl(
            status,
            searchInput,
            isImportant,
            viewType,
            1,
            rowsPerPage,
            filterBranchId,
            filterCreatedById,
            newSort,
            approvedId
        );
    };

    const syncFiltersToUrl = (
        status: string,
        search: string,
        important: boolean,
        tableview: string,
        page: number,
        pageSize: number,
        branchId: string,
        createdById: string,
        sortDir: string,
        approvedId: string
    ) => {
        setSearchParams((prev) => {
            const newParams = new URLSearchParams(prev);
            newParams.set("status", status);
            newParams.set("search", search);
            newParams.set("isImportant", String(important));
            newParams.set("tableview", tableview);
            newParams.set("page", String(page));
            newParams.set("pageSize", String(pageSize));
            newParams.set("branchId", branchId);
            newParams.set("createdById", createdById);
            newParams.set("sort", sortDir);
            newParams.set("approvedId", approvedId);
            return newParams;
        });
    };

    /* -------------------- VENDOR DROPDOWN -------------------- */


    const handlerVendorListSelect = (value: string) => {
        setApprovedId(value);
        syncFiltersToUrl(status, searchInput, isImportant, viewType, 1, rowsPerPage, filterBranchId, filterCreatedById, sortDir, value);
    };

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
                    <span className="divider"></span>
                    <button className="icon-button" onClick={() => setSidebarOpen(true)}>
                        <img src={Filter}/>
                    </button>
                    {viewType === "grid" && <span className="divider"></span>}
                    {viewType === "grid" && (<div style={{display: 'flex', alignItems: 'center'}}>
                        <button className="icon-button" style={{marginRight: '15px'}} title="Filter"
                                onClick={handleSortClick}>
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
                    {sidebarOpen && (<VendorFilterDrawer onApplyFilters={handleApplyFilters} isOpen={sidebarOpen}
                                                         onClose={() => setSidebarOpen(false)}
                                                         createdById={filterCreatedById}
                                                         branchId={filterBranchId}
                    />)}
                </div>
                <div className="table-header-right">
                    {status !== WorkflowStatus.APPROVED && (
                        <div className="branch-select-dropdown">
                            <CommonSearchableSelect
                                value={approvedId}
                                onChange={handlerVendorListSelect}
                                behavior={"single-select-search"}
                                variant="standard"
                                placeholder={STRINGS.VENDOR_SELECT_PLACEHOLDER_TEXT}
                                optionVariant="vendor"
                                showClearButton={true}
                            />


                            <Tooltip content={[
                                STRINGS.VISIBLE_WHEN_THE_RECORD,
                                STRINGS.USED_TO_SEARCH
                            ]}>
                                <img src={InfoCircle} alt="Info" style={{width: '20px', height: '20px'}}/>
                            </Tooltip>
                        </div>
                    )}
                    <span className="divider"></span>
                    <StatusSelectPopover
                        border={true}
                        trigger={
                            <div className="dropdown">
                <span style={{maxWidth: '90px'}}>
                  {selectStatusOptionsForFilter.find((opt) => opt.value === status)?.label ||
                      UiLabel.STATUS}
                </span>
                                <span className="dropdown-arrow">
                  <img src={ArrowDown} alt="Dropdown"/>
                </span>
                            </div>
                        }
                        position="left"
                        options={selectStatusOptionsForFilter}
                        onSelect={handleStatusSelect}
                        selectedValue={status} // Pass the selected value for highlighting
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
                    <TableViewToggle paramKey="tableview"/>
                    <span className="divider"></span>
                    <button className="export-button">
                        <img src={ExportIcon} alt="Download"/>
                    </button>
                </div>
            </div>

            {viewType === LayoutType.GRID ? (
                <VendorGrid
                    data={vendorData}
                    onRefreshApi={fetchVendors}
                />
            ) : (
                <VendorTable
                    data={vendorData}
                    onSortChange={setSortDir}
                    onSortBranchChange={setSortDir}
                    setSortBy={setSortBy}
                    onRefreshApi={fetchVendors}
                />
            )}

        </div>
    );
};

export default VendorList;
