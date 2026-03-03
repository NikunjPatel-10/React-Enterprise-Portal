import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowDown,
  ExportIcon,
  sort, sortDownArrow, sortUpArrow,
} from "../../../../shared/utilities/assets/shared.assets";
import SearchBar from "../../../../shared/components/Inputs/SearchBar/SearchBar.tsx";
import CheckboxButton from "../../../../shared/components/CheckBox/CheckBox.tsx";
import TableViewToggle from "../../../../shared/components/TableViewToggle/TableViewToggle.tsx";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";
import {CommonFlag, SortOrder, WorkflowStatus} from "../../../../core/utilities/enums/core.enum.ts";
import { Pagination } from "../../../Dashboard-Branch/models/branch.model.ts";
import ProductTable from "../ProductsTable/ProductsTable.tsx";
import { IProduct } from "../../models/productList.model.ts";
import ProductGrid from "../ProductGrid/ProductGrid.tsx";
import {selectStatusOptionsForFilter} from "../../../../core/utilities/constants/core.constant.ts";
import StatusSelectPopover from "../../../../shared/components/StatusSelectPopover/StatusSelectPopover.tsx";
import SelectPopover from "../../../../shared/components/Popover/SelectPopover.tsx";

interface DashBoardBranchListProps {
  currentPage: number;
  rowsPerPage: number;
  onPaginationChange?: (pagination: Pagination) => void;
}

const ProductList: React.FC<DashBoardBranchListProps> = ({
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
  const defaultSort = searchParams.get("sort") || "DESC";

  const [searchInput, setSearchInput] = useState(defaultSearch);
  const [searchParam, setSearchParam] = useState(defaultSearch);
  const [status, setStatus] = useState(defaultStatus);
  const [isImportant, setIsImportant] = useState(defaultImportant);
  const [sortBy, setSortBy] = useState<string>("updatedAt");
  const [sortDir, setSortDir] = useState<string>(defaultSort);
  const [viewType, setViewType] = useState(defaultViewType);
  const [productData, setProductData] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });

  const sortOptionList = [
    { label: "Created At", value: "createdAt" },
    { label: "Updated At", value: "updatedAt" },
    { label: "Product Name", value: "productName" },
    { label: "Product Code", value: "productCode" },
  ];
  // Remove the searchParams effect since we're initializing with URL params
  // Only keep it if you need to handle browser back/forward navigation
  useEffect(() => {
    // Only update if params changed externally (back/forward navigation)
    const urlStatus = searchParams.get("status") || WorkflowStatus.APPROVED;
    const urlSearch = searchParams.get("search") || "";
    const urlImportant = searchParams.get("isImportant") === "true";
    const urlViewType = searchParams.get("tableview") || "list";
    const urlSort = searchParams.get("sort") || "DESC";

    // Only update if different from current state to avoid unnecessary re-renders
    if (urlStatus !== status) setStatus(urlStatus);
    if (urlSearch !== searchInput) {
      setSearchInput(urlSearch);
      setSearchParam(urlSearch);
    }
    if (urlImportant !== isImportant) setIsImportant(urlImportant);
    if (urlViewType !== viewType) setViewType(urlViewType);
    if (urlSort !== sortDir) setSortDir(urlSort);
  }, [searchParams]); // Keep dependency but be more selective

  /**
   * Debounce searchInput → searchParam when typing
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== searchParam) {
        setSearchParam(searchInput);
        // Reset to page 1 when searching
        syncFiltersToUrl(status, searchInput, isImportant, viewType, 1, rowsPerPage,sortDir);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput, searchParam, status, isImportant, viewType, rowsPerPage]);

  /**
   * Fetch product data - ensure all dependencies are stable
   */
  const fetchProducts = useCallback(async () => {
    setLoading(true); // Add loading state
    try {
      const response = await axiosInstance.post<IProduct>(
          endpoints.product.getAllProducts,
          {
            status: status,
            isActive: true,
            searchParam: searchParam,
            sortDir: sortDir,
            sortBy: sortBy,
            page: currentPage,
            pageSize: rowsPerPage,
            isImportant: isImportant ? CommonFlag.YES : null,
          }
      );
      const res = response.data;
      if (res.rcode === 200) {
        setProductData(res.rdata || []);
        if (res.pagination && onPaginationChange) {
          onPaginationChange(res.pagination);
        }
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setProductData([]); // Set empty array instead of undefined
    } finally {
      setLoading(false);
    }
  }, [status, searchParam, sortBy,sortDir, currentPage, rowsPerPage, onPaginationChange,isImportant]); // Removed isImportant since it's not used

  // Fetch data on mount and when dependencies change
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);


  const syncFiltersToUrl = useCallback((
      status: string,
      search: string,
      important: boolean,
      tableview: string,
      page: number,
      pageSize: number,
      sortDir: string
  ) => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      newParams.set("status", status);
      newParams.set("search", search);
      newParams.set("isImportant", String(important));
      newParams.set("tableview", tableview);
      if (page > 0) newParams.set("page", String(page)); // Only set if page > 0
      newParams.set("pageSize", String(pageSize));
      newParams.set("sort", sortDir);
      return newParams;
    });
  }, [setSearchParams]);

  const handleStatusSelect = useCallback((value: string) => {
    setStatus(value);
    syncFiltersToUrl(value, searchInput, isImportant, viewType, 1, rowsPerPage,sortDir);
  }, [syncFiltersToUrl, searchInput, isImportant, viewType, rowsPerPage]);

  const handleImportantChange = useCallback((value: string, checked: boolean) => {
    setIsImportant(checked);
    syncFiltersToUrl(status, searchInput, checked, viewType, 1, rowsPerPage,sortDir);
  }, [syncFiltersToUrl, status, searchInput, viewType, rowsPerPage]);


  const handleSortClick = () => {
    const newSort = checked.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC;

    setChecked(prev => ({ ...prev, sort: newSort }));

    syncFiltersToUrl(
        status,
        searchInput,
        isImportant,
        viewType,
        1,
        rowsPerPage,
        newSort
    );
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
            {viewType === "grid" && <span className="divider"></span>}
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
          {/* Make sure TableViewToggle syncs with URL */}
          <TableViewToggle 
            paramKey="tableview"
            currentView={viewType}
            onViewChange={(newView) => {
              setViewType(newView);
              syncFiltersToUrl(status, searchInput, isImportant, newView, 1, rowsPerPage,sortDir);
            }}
          />
          <span className="divider"></span>
          <button className="export-button">
            <img src={ExportIcon} alt="Download" />
          </button>
        </div>
      </div>

        {viewType === "grid" ? (
            <ProductGrid data={productData || []} onRefreshApi={fetchProducts} />
        ) : (
            <ProductTable
                data={productData || []}
                onSortChange={setSortDir}
                setSortBy={setSortBy}
                onRefreshApi={fetchProducts}
            />
        )}
      </div>
  );
};

export default ProductList;