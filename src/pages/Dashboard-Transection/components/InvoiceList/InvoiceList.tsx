import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowDown,
  ExportIcon,
} from "../../../../shared/utilities/assets/shared.assets.ts";
import SearchBar from "../../../../shared/components/Inputs/SearchBar/SearchBar.tsx";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox.tsx";
import TableViewToggle from "../../../../shared/components/TableViewToggle/TableViewToggle.tsx";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";
import {WorkflowStatus} from "../../../../core/utilities/enums/core.enum.ts";
import { Pagination } from "../../../Dashboard-Branch/models/branch.model.ts";
import { IInvoice } from "../../models/invoiceList.model.ts";
import InvoiceGrid from "../InvoiceGrid/InvoiceGrid.tsx";
import {selectStatusOptionsForFilter} from "../../../../core/utilities/constants/core.constant.ts";
import StatusSelectPopover from "../../../../shared/components/StatusSelectPopover/StatusSelectPopover.tsx";
import InvoiceTable from "../InvoiceTable/InvoiceTable.tsx";

interface DashBoardBranchListProps {
  currentPage: number;
  rowsPerPage: number;
  onPaginationChange?: (pagination: Pagination) => void;
}

const InvoiceList: React.FC<DashBoardBranchListProps> = ({
  currentPage,
  rowsPerPage,
  onPaginationChange,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read defaults from URL during initialization
  const defaultStatus = searchParams.get("status") || WorkflowStatus.APPROVED;
  const defaultSearch = searchParams.get("search") || "";
  const defaultImportant = searchParams.get("isImportant") === "true";
  const defaultViewType = searchParams.get("tableview") || "list";

  const [searchInput, setSearchInput] = useState(defaultSearch);
  const [searchParam, setSearchParam] = useState(defaultSearch);
  const [status, setStatus] = useState(defaultStatus);
  const [isImportant, setIsImportant] = useState(defaultImportant);
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortDir, setSortDir] = useState<string>("DESC");
  const [viewType, setViewType] = useState(defaultViewType); 
  const [productData, setInvoiceData] = useState<any>();
  const [loading, setLoading] = useState(false);

  // Remove the searchParams effect since we're initializing with URL params
  // Only keep it if you need to handle browser back/forward navigation
  useEffect(() => {
    // Only update if params changed externally (back/forward navigation)
    const urlStatus = searchParams.get("status") || WorkflowStatus.APPROVED;
    const urlSearch = searchParams.get("search") || "";
    const urlImportant = searchParams.get("isImportant") === "true";
    const urlViewType = searchParams.get("tableview") || "list";

    // Only update if different from current state to avoid unnecessary re-renders
    if (urlStatus !== status) setStatus(urlStatus);
    if (urlSearch !== searchInput) {
      setSearchInput(urlSearch);
      setSearchParam(urlSearch);
    }
    if (urlImportant !== isImportant) setIsImportant(urlImportant);
    if (urlViewType !== viewType) setViewType(urlViewType);
  }, [searchParams]); // Keep dependency but be more selective

  /**
   * Debounce searchInput → searchParam when typing
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== searchParam) {
        setSearchParam(searchInput);
        // Reset to page 1 when searching
        syncFiltersToUrl(status, searchInput, isImportant, viewType, 1, rowsPerPage);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput, searchParam, status, isImportant, viewType, rowsPerPage]);

  /**
   * Fetch product data - ensure all dependencies are stable
   */
  const fetchInvoices = useCallback(async () => {
    setLoading(true); // Add loading state
    try {
      const response = await axiosInstance.post<IInvoice>(
        endpoints.product.getAllProducts,
        {
          status: status,
          isActive: true,
          searchParam: searchParam,
          sort: sortDir,
          page: currentPage,
          pageSize: rowsPerPage,
          // Note: isImportant is commented out in your original code
          // isImportant: isImportant ? CommonFlag.YES : null,
        }
      );
      const res = response.data;
      if (res.rcode === 200) {
        setInvoiceData(res.rdata || []);
        if (res.pagination && onPaginationChange) {
          onPaginationChange(res.pagination);
        }
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setInvoiceData([]); // Set empty array instead of undefined
    } finally {
      setLoading(false);
    }
  }, [status, searchParam, sortDir, currentPage, rowsPerPage, onPaginationChange]); // Removed isImportant since it's not used
  
  // Fetch data on mount and when dependencies change
  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const syncFiltersToUrl = useCallback((
    status: string,
    search: string,
    important: boolean,
    tableview: string,
    page: number,
    pageSize: number
  ) => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev); 
      newParams.set("status", status);
      newParams.set("search", search);
      newParams.set("isImportant", String(important));
      newParams.set("tableview", tableview);
      if (page > 0) newParams.set("page", String(page)); // Only set if page > 0
      newParams.set("pageSize", String(pageSize));
      return newParams;
    });
  }, [setSearchParams]);

  const handleStatusSelect = useCallback((value: string) => {
    setStatus(value);
    syncFiltersToUrl(value, searchInput, isImportant, viewType, 1, rowsPerPage);
  }, [syncFiltersToUrl, searchInput, isImportant, viewType, rowsPerPage]);

  const handleImportantChange = useCallback((value: string, checked: boolean) => {
    setIsImportant(checked);
    syncFiltersToUrl(status, searchInput, checked, viewType, 1, rowsPerPage);
  }, [syncFiltersToUrl, status, searchInput, viewType, rowsPerPage]);


  return (
    <div className="">
      <div className="customerList-table-header">
        <div className="table-header-left ">
          <SearchBar
            placeholder="Search here"
            searchValue={searchInput}
            onChange={setSearchInput}
          />
        </div>
        <div className="table-header-right">
          <StatusSelectPopover
              border={true}
              trigger={
                <div className="dropdown">
                          <span style={{maxWidth: '90px'}}>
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
              selectedValue={status} // Pass the selected value for highlighting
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
          {/* Make sure TableViewToggle syncs with URL */}
          <TableViewToggle 
            paramKey="tableview"
            currentView={viewType}
            onViewChange={(newView) => {
              setViewType(newView);
              syncFiltersToUrl(status, searchInput, isImportant, newView, 1, rowsPerPage);
            }}
          />
          <span className="divider"></span>
          <button className="export-button">
            <img src={ExportIcon} alt="Download" />
          </button>
        </div>
      </div>

      {viewType === "grid" ? (
        <InvoiceGrid data={productData || []} onRefreshApi={fetchInvoices} />
      ) : (
        <InvoiceTable
          data={productData || []}
          onSortChange={setSortDir}
          onSortBranchChange={setSortDir}
          setSortBy={setSortBy}
          onRefreshApi={fetchInvoices}
        />
      )}
    </div>
  );
};

export default InvoiceList;