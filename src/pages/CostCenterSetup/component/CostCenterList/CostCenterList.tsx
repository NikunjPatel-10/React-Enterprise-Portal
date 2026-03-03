import { useCallback, useEffect, useState } from "react";
import "./CostCenterList.css";
import Pagination from "../../../../shared/components/Pagination/Pagination";
import CostCenterListTable from "../CostCenterListTable/CostCenterListTable";
import CostCenterListHeader from "./CostCenterListHeader/CostCenterListHeader";
import { IGetAllCostCenterPayload } from "../../utilities/models/cost-center.model";
import { getAllCostCenter } from "../../utilities/services/cost-center.service";
import { useSearchParams } from "react-router-dom";
import {CommonFlag} from "../../../../core/utilities/enums/core.enum.ts";

const CostCenterList = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read defaults from URL
  const defaultStatus = searchParams.get("status") || "active";
  const defaultSearch = searchParams.get("search") || "";
  const defaultPage = parseInt(searchParams.get("page") || "1", 10);
  const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10);
  const defaultImportant = searchParams.get("isImportant") === "true";
  const [isImportant, setIsImportant] = useState(defaultImportant);

// -----States------
  const [currentPage, setCurrentPage] = useState(defaultPage);
  const [rowsPerPage, setRowsPerPage] = useState(defaultPageSize);
  const [searchInput, setSearchInput] = useState(defaultSearch);
  const [searchParam, setSearchParam] = useState(defaultSearch);

  const [sortBy, setSortBy] = useState("updatedAt");
  const [sortDir, setSortDir] = useState<"ASC" | "DESC">("DESC");
  const [isActive, setIsActive] = useState(defaultStatus);
  const [costCenterData, setCostCenterData] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);

  /**
     * When searchParams change (like hitting back button),
     * update local states immediately
     */
    useEffect(() => {
      const urlStatus = searchParams.get("status") || "active";
      const urlSearch = searchParams.get("search") || "";
      const urlPage = parseInt(searchParams.get("page") || "1", 10);
      const urlPageSize = parseInt(searchParams.get("pageSize") || "25", 10);
      const urlImportant = searchParams.get("isImportant") === "true";

      setIsActive(urlStatus);
      setSearchInput(urlSearch);
      setSearchParam(urlSearch); 
      setCurrentPage(urlPage);
      setRowsPerPage(urlPageSize);
      setIsImportant(urlImportant);
    }, [searchParams]);

  /**
   * Fetch all unit data
   */
  const fetchFields = useCallback(async () => {
    try {
      setLoading(true);
      const payload: IGetAllCostCenterPayload = {
        searchParam,
        isActive: isActive === "active",
        page: currentPage,
        pageSize: rowsPerPage,
        isImportant: isImportant ? CommonFlag.YES : null,
        sortBy: sortBy,
        sortDir: sortDir,
      };

      const response = await getAllCostCenter(payload);
      const res = response.data;

      if (res.rcode === 200) {
        setCostCenterData(res.rdata);
        setTotalRecords(res.pagination.totalRecords || 0);
        setTotalPages(res.pagination.totalPage || 1);
      }
    } catch (error) {
      console.error("Error fetching fields:", error);
    } finally {
      setLoading(false);
    }
  }, [searchParam, sortBy,sortDir, currentPage, rowsPerPage, isActive, isImportant]);

  // Fetch when dependencies change
  useEffect(() => {
    fetchFields();
  }, [fetchFields]);

  /**
   * Debounce searchInput → searchParam when typing
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== searchParam) {
        setSearchParam(searchInput);
        setCurrentPage(1);
        syncFiltersToUrl(isActive, searchInput, 1, rowsPerPage, isImportant);
      }
    }, 500); 
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleActiveFilterChange = (value: string) => {
    setIsActive(value);
    setCurrentPage(1);
    syncFiltersToUrl(value, searchInput, 1, rowsPerPage, isImportant);
  };

   const syncFiltersToUrl = (
    status: string,
    search: string,
    page: number,
    pageSize: number,
    isImportant:any
  ) => {
    setSearchParams({
      status,
      search,
      page: String(page),
      pageSize: String(pageSize),
      isImportant
    });
  };

  return (
    <div className="cost-center-list-wrapper">
      <div>
      
      <CostCenterListHeader
        searchParam={searchInput}
        status={isActive}
        onSearchChange={setSearchInput} // instant typing
        onActiveFilterChange={handleActiveFilterChange}
        setIsImportant={setIsImportant}
        isImportant={isImportant}
      />
      <CostCenterListTable
        costCenterData={costCenterData}
        loading={loading}
        onRefreshApi={fetchFields}
        onSortChange={setSortDir}
        setSortBy={setSortBy}
      />
        </div>
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        rowsPerPage={rowsPerPage}
        onPageChange={(page) => {
          setCurrentPage(Math.max(1, page));
          syncFiltersToUrl(isActive, searchInput, page, rowsPerPage,isImportant);
        }}
        onRowsPerPageChange={(rows) => {
          setRowsPerPage(rows);
          setCurrentPage(1);
          syncFiltersToUrl(isActive, searchInput, 1, rows,isImportant);
        }}
      />
    </div>
  );
};

export default CostCenterList;
