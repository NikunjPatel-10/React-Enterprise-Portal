import  { useCallback, useEffect, useState } from "react";
import "./UnitList.css";
import UnitListTable from "../UnitListTable/UnitListTable";
import UnitListHeader from "./UnitListHeader/UnitListHeader";
import Pagination from "../../../../shared/components/Pagination/Pagination";
import { IGetAllUnitPayload } from "../../utilities/models/unit.model";
import { getAllUnits } from "../../utilities/services/unit.service";
import { useSearchParams } from "react-router-dom";
import {CommonFlag} from "../../../../core/utilities/enums/core.enum.ts";

const UnitList = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read defaults from URL (on initial load / back navigation)
  const defaultStatus = searchParams.get("status") || "active";
  const defaultSearch = searchParams.get("search") || "";
  const defaultPage = parseInt(searchParams.get("page") || "1", 10);
  const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10);
  const defaultImportant = searchParams.get("isImportant") === "true";
  const [isImportant, setIsImportant] = useState(defaultImportant);

  const [currentPage, setCurrentPage] = useState(defaultPage);
  const [rowsPerPage, setRowsPerPage] = useState(defaultPageSize);
  const [searchInput, setSearchInput] = useState(defaultSearch);
  const [searchParam, setSearchParam] = useState(defaultSearch);
  const [sortBy, setSortBy] = useState("updatedAt");
  const [sortDir, setSortDir] = useState<"ASC" | "DESC">("DESC");
  const [isActive, setIsActive] = useState(defaultStatus); // "active" | "inactive"
  const [units, setUnits] = useState<any[]>([]);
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
      const payload: IGetAllUnitPayload = {
        searchParam,
        isActive: isActive === "active",
        isImportant: isImportant ? CommonFlag.YES : null,
        page: currentPage,
        pageSize: rowsPerPage,
        sortBy: sortBy,
        createdBy: '',
        sortDir: sortDir,
      };

      const response = await getAllUnits(payload);
      const res = response.data;

      if (res.rcode === 200) {
        setUnits(res.rdata);
        setTotalPages(res.pagination.totalPage || 1);
      }
    } catch (error) {
      console.error("Error fetching fields:", error);
    } finally {
      setLoading(false);
    }
  }, [searchParam, sortDir,sortBy, currentPage, rowsPerPage, isActive, isImportant]);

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
    isImportant:any,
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
    <div className="unit-list-wrapper">
      <div>
      <UnitListHeader
        searchParam={searchInput}
        status={isActive}
        onSearchChange={setSearchInput}
        onActiveFilterChange={handleActiveFilterChange}
        setIsImportant={setIsImportant}
        isImportant={isImportant}
      />
      <UnitListTable
        UnitListData={units}
        loading={loading}
        onSortChange={setSortDir}
        setSortBy={setSortBy}
        sortBy={sortBy}
        onRefreshApi={fetchFields}
        />
        </div>
      <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          rowsPerPage={rowsPerPage}
          onPageChange={(page) => {
            setCurrentPage(Math.max(1, page));
            syncFiltersToUrl(isActive, searchInput, page, rowsPerPage, isImportant);
          }}
          onRowsPerPageChange={(rows) => {
            setRowsPerPage(rows);
            setCurrentPage(1);
            syncFiltersToUrl(isActive, searchInput, 1, rows, isImportant);
          }}
      />
    </div>
  );
};

export default UnitList;
