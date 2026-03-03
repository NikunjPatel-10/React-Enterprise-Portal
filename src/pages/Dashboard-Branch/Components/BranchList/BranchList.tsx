import React, {useEffect, useState} from "react";
import {useSearchParams} from "react-router-dom";
import {
    ArrowDown,
    ExportIcon,
    Filter,
    InfoCircle,
    sort, sortDownArrow, sortUpArrow,
} from "../../../../shared/utilities/assets/shared.assets";

import SearchBar from "../../../../shared/components/Inputs/SearchBar/SearchBar";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox";
import TableViewToggle from "../../../../shared/components/TableViewToggle/TableViewToggle";
import Tooltip from "../../../../shared/components/Tooltip/Tooltip";
import StatusSelectPopover from
        "../../../../shared/components/StatusSelectPopover/StatusSelectPopover";
import axiosInstance, {endpoints} from "../../../../utils/axios";
import BranchTableView from "../BranchTable/BranchTable";
import BranchDataGrid from "../BranchGrid/BranchGrid";
import BranchFilterDrawer from "../BranchFilterDrawer/BranchFilterDrawer";

import {
    CommonFlag,
    SortOrder,
    WorkflowStatus,
} from "../../../../core/utilities/enums/core.enum";
import {STRINGS} from "../../../../core/utilities/constants/strings";
import {selectStatusOptionsForFilter} from
        "../../../../core/utilities/constants/core.constant";

import {
    BranchResponse,
    BranchData,
    Pagination,
} from "../../models/branch.model";
import CommonSearchableSelect
    from "../../../../shared/components/Inputs/CommonSearchableSelectInput/CommonSearchableSelect.tsx";
import SelectPopover from "../../../../shared/components/Popover/SelectPopover.tsx";

interface DashBoardBranchListProps {
    currentPage: number;
    rowsPerPage: number;
    onPaginationChange?: (pagination: Pagination) => void;
}

const DashBoardBranchList: React.FC<DashBoardBranchListProps> = ({
                                                                     currentPage,
                                                                     rowsPerPage,
                                                                     onPaginationChange,
                                                                 }) => {
    const [searchParams, setSearchParams] = useSearchParams();


    /* -------------------- URL BASED STATE -------------------- */
    const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
    const [searchParam, setSearchParam] = useState(searchParams.get("search") || "");
    const [status, setStatus] = useState(
        searchParams.get("status") || WorkflowStatus.APPROVED
    );
    const [isImportant, setIsImportant] = useState(
        searchParams.get("isImportant") === "true"
    );
    const [viewType, setViewType] = useState(searchParams.get("tableview") || "list");
    const [sortBy, setSortBy] = useState("updatedAt");
    const [sortDir, setSortDir] = useState(
        searchParams.get("sort") || SortOrder.DESC
    );

    const [selectedBranch, setSelectedBranch] = useState(
        searchParams.get("branchId") || ""
    );
    const [createdById, setCreatedById] = useState(
        searchParams.get("createdById") || ""
    );
    const [approvedId, setApprovedId] = useState(
        searchParams.get("approvedId") || ""
    );

    const [checked, setChecked] = useState<{ sort: string }>({sort: SortOrder.DESC});

    const sortOptionList = [
        {label: "Created At", value: "createdAt"},
        {label: "Updated At", value: "updatedAt"},
        {label: "Branch Code", value: "branchCode"},
        {label: "Branch Title", value: "branchTitle"},
    ];

    /* -------------------- DATA STATE -------------------- */
    const [branchData, setBranchData] = useState<BranchData[]>([]);
    const [sidebarOpen, setSidebarOpen] = useState(false);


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
        setSelectedBranch(urlBranchId)
        setCreatedById(urlCreatedById)
        setSortDir(urlSort);
        setApprovedId(urlApprovedId);
    }, [searchParams]);


    /* -------------------- SEARCH DEBOUNCE -------------------- */
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearchParam(searchInput);
        }, 500);

        return () => clearTimeout(timer);
    }, [searchInput]);

    /* -------------------- FETCH BRANCH LIST -------------------- */
    const fetchBranchData = async () => {
        try {
            const response = await axiosInstance.post<BranchResponse>(
                endpoints.dashboardBranch.dashboardBranchList,
                {
                    status:
                        status === WorkflowStatus.APPROVED
                            ? WorkflowStatus.APPROVED
                            : WorkflowStatus.DRAFT,
                    requestedStatus:
                        status === WorkflowStatus.APPROVED ? "" : status,
                    isImportant: isImportant ? CommonFlag.YES : null,
                    searchParam,
                    sortBy,
                    sortDir,
                    page: currentPage,
                    pageSize: rowsPerPage,
                    branchId: selectedBranch,
                    createdBy: createdById,
                    approvedId,
                }
            );

            if (response.data?.rcode === 200) {
                setBranchData(response.data.rdata || []);
                response.data.pagination &&
                onPaginationChange?.(response.data.pagination);
            }
        } catch (error) {
            console.error("Error fetching branch list:", error);
        }
    };

    useEffect(() => {
        fetchBranchData();
    }, [
        status,
        isImportant,
        searchParam,
        sortBy,
        sortDir,
        selectedBranch,
        createdById,
        currentPage,
        rowsPerPage,
        approvedId,
    ]);

    /* -------------------- URL SYNC -------------------- */
    const syncFiltersToUrl = (params: Record<string, string>) => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            Object.entries(params).forEach(([k, v]) => {
                if (v !== undefined) next.set(k, v);
            });
            return next;
        });
    };

    /* -------------------- HANDLERS -------------------- */
    const handleStatusSelect = (value: string) => {
        if (value === WorkflowStatus.APPROVED) {
            setApprovedId("");
            syncFiltersToUrl({approvedId: ""});
        }
        setStatus(value);
        syncFiltersToUrl({status: value, page: "1"});
    };

    const handleImportantChange = (_: string, checked: boolean) => {
        setIsImportant(checked);
        syncFiltersToUrl({isImportant: String(checked), page: "1"});
    };

    const handleSortClick = () => {
        const next = sortDir === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC;
        setSortDir(next);
        syncFiltersToUrl({sort: next});
    };

    const handleApplyFilters = (filters: {
        branchId: string;
        createdById: string;
    }) => {
        setSelectedBranch(filters.branchId);
        setCreatedById(filters.createdById);
        syncFiltersToUrl({
            branchId: filters.branchId,
            createdById: filters.createdById,
            page: "1",
        });
    };

    /* -------------------- BRANCH DROPDOWN -------------------- */


    const handlerBranchListSelect = (value: string) => {
        setApprovedId(value);
        syncFiltersToUrl({approvedId: value});
    };


    const handleSortSelect = (value: string) => {
        setSortBy(value);
    };


    return (
        <div>
            <div className="customerList-dashboard-table-header">
                <div className="table-header-left">
                    <SearchBar
                        placeholder="Search here"
                        searchValue={searchInput}
                        onChange={setSearchInput}
                    />

                    <span className="divider"/>

                    <button
                        className="icon-button"
                        onClick={() => setSidebarOpen(true)}
                    >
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

                </div>

                <div className="table-header-right">
                    {status !== WorkflowStatus.APPROVED && (
                        <div className="branch-select-dropdown">

                            <CommonSearchableSelect
                                value={approvedId}
                                onChange={handlerBranchListSelect}
                                behavior={"single-select-search"}
                                showCheckbox={true}
                                placeholder={STRINGS.BRANCH_SELECT_PLACEHOLDER_TEXT}
                                optionVariant="branch"
                                showClearButton={true}
                            />

                            <Tooltip
                                content={[
                                    STRINGS.VISIBLE_WHEN_THE_RECORD,
                                    STRINGS.USED_TO_SEARCH,
                                ]}
                            >
                                <img
                                    src={InfoCircle}
                                    alt="Info"
                                    style={{width: 20, height: 20}}
                                />
                            </Tooltip>
                        </div>
                    )}

                    <span className="divider"/>

                    <StatusSelectPopover
                        trigger={
                            <div className="dropdown">
                                <span style={{maxWidth: "90px"}}>
                                    {
                                        selectStatusOptionsForFilter.find(
                                            (opt) => opt.value === status
                                        )?.label
                                    }
                                </span>
                                <span className="dropdown-arrow">
                                    <img src={ArrowDown}/>
                                </span>
                            </div>
                        }
                        position="left"
                        options={selectStatusOptionsForFilter}
                        onSelect={handleStatusSelect}
                        selectedValue={status}
                    />

                    <span className="divider"/>

                    <CheckboxButton
                        label="Show marked as important only"
                        value="1"
                        name="isImportant"
                        checked={isImportant}
                        onChange={handleImportantChange}
                    />

                    <span className="divider"/>

                    <TableViewToggle paramKey="tableview"/>

                    <span className="divider"/>

                    <button className="export-button">
                        <img src={ExportIcon}/>
                    </button>
                </div>
            </div>

            {viewType === "grid" ? (
                <BranchDataGrid
                    data={branchData}
                    onRefreshApi={fetchBranchData}
                />
            ) : (
                <BranchTableView
                    data={branchData}
                    setSortBy={setSortBy}
                    onSortChange={setSortDir}
                    onRefreshApi={fetchBranchData}
                />
            )}

            {sidebarOpen && (
                <BranchFilterDrawer
                    isOpen
                    onClose={() => setSidebarOpen(false)}
                    onApplyFilters={handleApplyFilters}
                    branchId={selectedBranch}
                    createdById={createdById}
                />
            )}
        </div>
    );
};

export default DashBoardBranchList;
