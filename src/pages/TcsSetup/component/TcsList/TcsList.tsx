import React, { useCallback, useEffect, useState } from "react";
import "./TcsList.css";
import Pagination from "../../../../shared/components/Pagination/Pagination";
import TcsListHeader from "./TcsListHeader/TcsListHeader";
import TcsListTable from "../TcsListTable/TcsListTable";
import { IGetAllTdsTcsPayload } from "../../../TdsSetup/utilities/models/tds.model";
import { getAllTcs } from "../../utilities/services/tcs.service";
import { useSearchParams } from "react-router-dom";

const TcsList = () => {

  const [searchParams, setSearchParams] = useSearchParams();

  // Read defaults from URL
  const defaultStatus = searchParams.get("status") || "active";
  const defaultSearch = searchParams.get("search") || "";
  const defaultPage = parseInt(searchParams.get("page") || "1", 10);
    const defaultPageSize = parseInt(searchParams.get("pageSize") || "10", 25);

  const [currentPage, setCurrentPage] = useState(defaultPage);
  const [rowsPerPage, setRowsPerPage] = useState(defaultPageSize);

  // Instant search text for input display
  const [searchInput, setSearchInput] = useState(defaultSearch);

  // Actual search param used for API calls (debounced)
  const [searchParam, setSearchParam] = useState(defaultSearch);

    const [sortBy, setSortBy] = useState("updatedAt");
    const [sortDir, setSortDir] = useState<"ASC" | "DESC">("DESC");
    const [isActive, setIsActive] = useState(defaultStatus);
  const [tcs, setTcs] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);

  /**
   * Fetch all unit data
   */
  const getAllTcsData = useCallback(async () => {
    try {
      setLoading(true);
      const payload: IGetAllTdsTcsPayload = {
        searchParam,
        isActive: isActive === "active",
        page: currentPage,
        pageSize: rowsPerPage,
          sortBy: sortBy,
          sortDir: sortDir,
          type: "TCS",
      };

      const response = await getAllTcs(payload);
      const res = response.data;

      if (res.rcode === 200) {
        setTcs(res.rdata);
        setTotalRecords(res.pagination.totalRecords || 0);
        setTotalPages(res.pagination.totalPage || 1);
      }
    } catch (error) {
      console.error("Error fetching fields:", error);
    } finally {
      setLoading(false);
    }
  }, [searchParam, sortBy,sortDir, currentPage, rowsPerPage, isActive]);

  // Fetch when dependencies change
  useEffect(() => {
    getAllTcsData();
  }, [getAllTcsData]);

  // Debounce searchInput -> searchParam
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchParam(searchInput);
      setCurrentPage(1);
        setRowsPerPage(25);
        syncFiltersToUrl(isActive, searchInput, 1, 25);
    }, 1000); // 1 second debounce
    return () => clearTimeout(timer);
  }, [searchInput,isActive]);

  // Generic debounce helper (no NodeJS.Timeout type)
  const debounce = (func: Function, delay: number) => {
    let timeoutId: any;
    return (...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };

   const handleActiveFilterChange = useCallback(
      debounce((value: string) => {
        setIsActive(value); 
        setCurrentPage(1);
          setRowsPerPage(25);
          syncFiltersToUrl(value, searchInput, 1, 25);
      }, 300),
      [searchInput]
    );

    const syncFiltersToUrl = (
      status: string,
      search: string,
      page: number,
      pageSize: number
    ) => {
      setSearchParams({
        status,
        search,
        page: String(page),
        pageSize: String(pageSize),
      });
    };

  return (
    <div className="tcs-list-wrapper">
      <div>
      <TcsListHeader
        searchParam={searchInput}
        onSearchChange={setSearchInput} // instant typing
        onActiveFilterChange={handleActiveFilterChange}
      />
      <TcsListTable
        tcsListData={tcs}
        loading={loading}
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
                syncFiltersToUrl(isActive, searchInput, page, rowsPerPage);
            }}
            onRowsPerPageChange={(rows) => {
                setRowsPerPage(rows);
                setCurrentPage(1);
                syncFiltersToUrl(isActive, searchInput, 1, rows);
            }}
        />
    </div>
  );
};

export default TcsList;
