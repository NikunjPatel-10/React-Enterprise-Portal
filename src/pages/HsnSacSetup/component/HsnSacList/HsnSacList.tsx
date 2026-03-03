import React, { useCallback, useEffect, useState } from "react";
import "./HsnSacList.css";
import HsnSacListTable from "../HsnSacListTable/HsnSacListTable";
import HsnSacListHeader from "./HsnSacListHeader/HsnSacListHeader";
import Pagination from "../../../../shared/components/Pagination/Pagination";
import { IGetAllHsnSacPayload } from "../../utilities/models/hsnSac.model";
import { getAllHsnSac } from "../../utilities/services/hsnSac.service";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import {CommonFlag} from "../../../../core/utilities/enums/core.enum.ts";

interface HsnSac {
  id: string;
  code: string;
  description: string;
  // Add other fields based on API response
}

const HsnSacList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  // Read defaults from URL, set pageSize to 25 by default
  const defaultSearch = searchParams.get("search") || "";
  const defaultStatus = searchParams.get("status") || "Active";
  const defaultGstGroupId = searchParams.get("gstGroupId") || null;
  const defaultType = searchParams.get("type") || "HSN";
  const defaultPage = parseInt(searchParams.get("page") || "1", 10);
  const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10); // Changed to 25
  const defaultImportant = searchParams.get("isImportant") === "true";

  const [currentPage, setCurrentPage] = useState(defaultPage);
  const [rowsPerPage, setRowsPerPage] = useState(defaultPageSize);
  const [searchInput, setSearchInput] = useState(defaultSearch);
  const [searchParam, setSearchParam] = useState(defaultSearch);
  const [sortBy, setSortBy] = useState("updatedAt");
  const [sortDir, setSortDir] = useState<"ASC" | "DESC">("DESC");
  const [isActive, setIsActive] = useState(defaultStatus === "Active");
  const [gstGroupId, setGstGroupId] = useState<number | null>(
    defaultGstGroupId ? parseInt(defaultGstGroupId) : null
  );
  const [type, setType] = useState<string>(defaultType);
  const [hsnSacData, setHsnSacData] = useState<HsnSac[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);

  const [isImportant, setIsImportant] = useState(defaultImportant);

  // Sync state with URL parameters
  useEffect(() => {
    const urlSearch = searchParams.get("search") || "";
    const urlStatus = searchParams.get("status") || "Active";
    const urlGstGroupId = searchParams.get("gstGroupId") || null;
    const urlType = searchParams.get("type") || "HSN";
    const isImportant = searchParams.get("isImportant") === "true";
    const urlPage = parseInt(searchParams.get("page") || "1", 10);
    const urlPageSize = parseInt(searchParams.get("pageSize") || "25", 10); // Changed to 25

    setSearchInput(urlSearch);
    setSearchParam(urlSearch);
    setIsActive(urlStatus === "Active");
    setGstGroupId(urlGstGroupId ? parseInt(urlGstGroupId) : null);
    setType(urlType);
    setCurrentPage(urlPage);
    setRowsPerPage(urlPageSize);
    setIsImportant(isImportant);
  }, [searchParams]);



  // Debounce searchInput -> searchParam
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchParam(searchInput);
      setCurrentPage(1);
      syncFiltersToUrl(
        isActive ? "Active" : "InActive",
        searchInput,
        gstGroupId ? String(gstGroupId) : null,
        type,
        1,
        rowsPerPage,
          isImportant
      );
    }, 1000);
    return () => clearTimeout(timer);
  }, [searchInput, isActive, gstGroupId, type, rowsPerPage,isImportant]);

  // Handle pagination edge case
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
      syncFiltersToUrl(
        isActive ? "Active" : "InActive",
        searchInput,
        gstGroupId ? String(gstGroupId) : null,
        type,
        totalPages,
        rowsPerPage,
          isImportant
      );
    }
  }, [totalPages, currentPage, isActive, searchInput, gstGroupId, type, rowsPerPage,isImportant]);

  // Fetch all HSN/SAC data
  const fetchFields = useCallback(async () => {
    try {
      setLoading(true);
      const payload: IGetAllHsnSacPayload = {
        searchParam,
        isActive,
        isImportant: isImportant ? CommonFlag.YES : null,
        page: currentPage,
        pageSize: rowsPerPage,
        type,
        gstGroupId: gstGroupId,
        sortBy: sortBy,
        createdBy: '',
        sortDir: sortDir,
      };

      const response = await getAllHsnSac(payload);
      const res = response.data;

      if (res.rcode === 200) {
        setHsnSacData(res.rdata);
        setTotalRecords(res.pagination.totalRecords || 0);
        setTotalPages(res.pagination.totalPage || 1);
      } 
    } catch (error) {
      console.error("Error fetching HSN/SAC data:", error);
    } finally {
      setLoading(false);
    }
  }, [searchParam, sortDir,sortBy, currentPage, rowsPerPage, isActive, gstGroupId, type,isImportant]);

  useEffect(() => {
    fetchFields();
  }, [fetchFields]);


  // Generic debounce util
  const debounce = (func: Function, delay: number) => {
    let timeoutId: any;
    return (...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };

  const handleActiveFilterChange = useCallback(
    debounce((value: boolean) => {
      setIsActive(value);
      setCurrentPage(1);
      syncFiltersToUrl(
        value ? "Active" : "InActive",
        searchInput,
        gstGroupId ? String(gstGroupId) : null,
        type,
        1,
        rowsPerPage,
          isImportant
      );
    }, 300),
    [searchInput, gstGroupId, type, rowsPerPage]
  );

  const handleGstGroupFilterChange = useCallback(
    debounce((value: string | null) => {
      const newGstGroupId = value ? parseInt(value) : null;
      setGstGroupId(newGstGroupId);
      setCurrentPage(1);
      syncFiltersToUrl(
        isActive ? "Active" : "InActive",
        searchInput,
        value,
        type,
        1,
        rowsPerPage,
          isImportant
      );
    }, 300),
    [isActive, searchInput, type, rowsPerPage,isImportant]
  );

  const handleTypeFilterChange = useCallback(
    debounce((value: string) => {
      setType(value);
      setCurrentPage(1);
      syncFiltersToUrl(
        isActive ? "Active" : "InActive",
        searchInput,
        gstGroupId ? String(gstGroupId) : null,
        type,
        1,
        rowsPerPage,
          isImportant
      );
    }, 300),
    [isActive, searchInput, gstGroupId, rowsPerPage,isImportant]
  );

  const syncFiltersToUrl = (
    status: string,
    search: string,
    gstGroupId: string | null,
    type: string,
    page: number,
    pageSize: number,
    isImportant: string | null ,
  ) => {
    const params: { [key: string]: string } = {
      status,
      search,
      type,
      page: String(page),
      pageSize: String(pageSize),
      isImportant,
    };
    if (gstGroupId) {
      params.gstGroupId = gstGroupId;
    }
    setSearchParams(params);
  };

  return (
    <div className="hsn-sac-list-wrapper">
      <div>

      <HsnSacListHeader
        searchParam={searchInput}
        isActive={isActive}
        gstGroupId={gstGroupId ? String(gstGroupId) : null}
        type={type}
        onSearchChange={setSearchInput}
        onActiveFilterChange={handleActiveFilterChange}
        onGstGroupFilterChange={handleGstGroupFilterChange}
        onTypeFilterChange={handleTypeFilterChange}
        setIsImportant={setIsImportant}
        isImportant={isImportant}
        />
      <HsnSacListTable
        hsnSacData={hsnSacData}
        loading={loading}
        onSortChange={setSortDir}
        onRefreshApi={fetchFields}
        setSortBy={setSortBy}
      />
        </div>
      <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          rowsPerPage={rowsPerPage}
          onPageChange={(page) => {
            setCurrentPage(Math.max(1, page));
            syncFiltersToUrl(
                isActive ? "Active" : "InActive",
                searchInput,
                gstGroupId ? String(gstGroupId) : null,
                type,
                page,
                rowsPerPage,
                isImportant
            );
          }}
          onRowsPerPageChange={(rows) => {
            setRowsPerPage(rows);
            setCurrentPage(1);
            syncFiltersToUrl(
                isActive ? "Active" : "InActive",
                searchInput,
                gstGroupId ? String(gstGroupId) : null,
                type,
                1,
                rows,
                isImportant
            );
          }}
      />
    </div>
  );
};

export default HsnSacList;