import { useSearchParams } from 'react-router-dom'
import {ArrowDown, ExportIcon, sortDownArrow, sortUpArrow} from '../../../../shared/utilities/assets/shared.assets.ts'
import LedgerTableView from "../LedgerTable/LedgerTable.tsx";
import LedgerDataGrid from "../LedgerGrid/LedgerGrid.tsx";
import SearchBar from "../../../../shared/components/Inputs/SearchBar/SearchBar.tsx";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox.tsx";
import TableViewToggle from "../../../../shared/components/TableViewToggle/TableViewToggle.tsx";
import React, { useEffect, useState } from "react";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";

import SelectPopover from "../../../../shared/components/Popover/SelectPopover.tsx";
import { ILedgerAccount, ILedgerResponse, IPagination } from '../../models/ledger.model.ts';
import { accountTypes } from '../../../../core/utilities/constants/core.constant.ts';
import {CommonFlag, SortOrder} from "../../../../core/utilities/enums/core.enum.ts";



interface DashBoardLedgerListProps {
    currentPage: number;
    rowsPerPage: number;
    onPaginationChange?: (pagination: IPagination) => void;
}

const DashBoardLedgerList: React.FC<DashBoardLedgerListProps> = ({
    currentPage,
    rowsPerPage,
    onPaginationChange
}) => {
    const [searchParams, setSearchParams] = useSearchParams();

    // Read defaults from URL (on initial load / back navigation)
    const defaultAccountType = searchParams.get("accountType") || "RECEIVABLE";
    const defaultSearch = searchParams.get("search") || "";
    const defaultViewType = searchParams.get("tableview") || "list";
    const defaultStatus = searchParams.get("status") || "ACTIVE";
    const defaultImportant = searchParams.get("isImportant") === "true";
    const [loading, setLoading] = useState(false);
    const [isImportant, setIsImportant] = useState(defaultImportant);
    const [isActive, setIsActive] = useState(defaultStatus);
    const [ledgerData, setLedgerData] = useState<ILedgerAccount[]>([]);
    const [searchInput, setSearchInput] = useState(defaultSearch);
    const [searchParam, setSearchParam] = useState(defaultSearch);
    const [selectedAccountType, setSelectedAccountType] = useState<string>(defaultAccountType);
    const [sortBy, setSortBy] = useState("updatedAt");
    const [sortDir, setSortDir] = useState<"ASC" | "DESC">("DESC");
    const [viewType, setViewType] = useState(defaultViewType);
    const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });

    const sortOptionList = [
        { label: "Created At", value: "createdAt" },
        { label: "Updated At", value: "updatedAt" },
        { label: "Account Name", value: "accountName" },
        { label: "Account Code", value: "accountCode" },
    ];
    const Status = [
        { value: "ACTIVE", label: "Active" },
        { value: "INACTIVE", label: "In Active" },
    ];

    /**
  * When searchParams change (like hitting back button),
  * update local states immediately
  */
    useEffect(() => {
        const defaultAccountType = searchParams.get("accountType") || "RECEIVABLE";
        const urlSearch = searchParams.get("search") || "";
        const urlImportant = searchParams.get("isImportant") === "true";
        const urlStatus = searchParams.get("status") || "ACTIVE";
        const urlViewType = searchParams.get("tableview") || "list";
        setSelectedAccountType(defaultAccountType)
        setSearchInput(urlSearch);
        setSearchParam(urlSearch);
        setIsImportant(urlImportant);
        setIsActive(urlStatus);
        setViewType(urlViewType);
    }, [searchParams]);


    // Derive selected value for highlighting

    const syncFiltersToUrl = (
        selectedAccountType: string,
        search: string,
        important: boolean,
        tableview: string,
        page: number,
        pageSize: number,
        status: string,
    ) => {
        setSearchParams((prev) => {
            const newParams = new URLSearchParams(prev);
            newParams.set("accountType", selectedAccountType);
            newParams.set("search", search);
            newParams.set("isImportant", String(important));
            newParams.set("tableview", tableview);
            newParams.set("page", String(page));
            newParams.set("pageSize", String(pageSize));
            newParams.set("status", String(status));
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
                syncFiltersToUrl(selectedAccountType, searchInput, isImportant, viewType, 1, rowsPerPage, isActive);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [searchInput, searchParam, selectedAccountType, isImportant, viewType, rowsPerPage, isActive]);



    const getDashBoardLedgerListApi = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.post<ILedgerResponse>(
                endpoints.dashboardLedger.dashboardLedgerList,
                {
                    accountName: "",
                    accountCode: "",
                    accountType: selectedAccountType || "RECEIVABLE",
                    ledgerHeadId: null,
                    page: currentPage,
                    pageSize: rowsPerPage,
                    activeStatus: isActive,
                    searchText: searchParam,
                    isImportant: isImportant ? CommonFlag.YES : null,
                    sortBy: sortBy,
                    sortDir: sortDir,
                }
            );

            const res: ILedgerResponse = response.data;
            if (res.rcode === 200) {
                if (res.rdata) {
                    setLedgerData(res.rdata || []);
                }
                if (res.pagination && onPaginationChange) {
                    onPaginationChange(res.pagination);
                }
            }

        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        getDashBoardLedgerListApi();
    }, [searchParam, isImportant, sortBy, sortDir, selectedAccountType, isActive, currentPage, rowsPerPage]);


    const handleSortClick = () => {
        const newSort = checked.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC;

        setChecked(prev => ({ ...prev, sort: newSort }));
        setSortDir(newSort)
    };

    const handleSortSelect = (value: string) => {
        setSortBy(value);
    };

    return (
        <div className=''>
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
                    {/* Account Type Filter */}
                    <SelectPopover
                        border={true}
                        trigger={
                            <div className="dropdown">
                                <span>{selectedAccountType ? accountTypes.find(a => a.value === selectedAccountType)?.label : "RECEIVABLE"}</span>
                                <span className="dropdown-arrow">
                                    <img src={ArrowDown} alt="Dropdown" />
                                </span>
                            </div>
                        }
                        position="left"
                        options={accountTypes}
                        onSelect={(value: string) => setSelectedAccountType(value)}
                        selectedValue={selectedAccountType}
                    />

                    <span className="divider"></span>
                    <SelectPopover
                        border={true}
                        trigger={
                            <div className="dropdown">
                                <span>
                                    {isActive
                                        ? Status.find((opt) => opt.value === isActive)?.label
                                        : "Status"}
                                </span>
                                <span className="dropdown-arrow">
                                    <img src={ArrowDown} alt="Dropdown" />
                                </span>
                            </div>
                        }
                        position="left"
                        options={Status}
                        onSelect={(value: string) => {
                            setIsActive(value);
                            syncFiltersToUrl(selectedAccountType, searchInput, isImportant, viewType, 1, rowsPerPage, value);
                        }}

                        selectedValue={isActive}

                    />
                    <span className="divider"></span>
                    <div className="important-checkbox">
                        <CheckboxButton
                            label="Show marked as important only"
                            value="1"
                            name="isImportant"
                            checked={isImportant || false}
                            onChange={(value, checked) => {
                                setIsImportant(checked)
                                syncFiltersToUrl(
                                    selectedAccountType,
                                    searchInput,
                                    checked,
                                    viewType,
                                    1,
                                    rowsPerPage,
                                    isActive
                                );
                            }}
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

            {viewType === 'grid' ? (
                <LedgerDataGrid data={ledgerData} onRefreshApi={getDashBoardLedgerListApi} />
            ) : (
                <LedgerTableView
                    data={ledgerData}
                    onSortChange={setSortDir}
                    setSortBy={setSortBy}
                    onRefreshApi={getDashBoardLedgerListApi}
                    loading={loading}
                />
            )}
        </div>
    )
}

export default DashBoardLedgerList
