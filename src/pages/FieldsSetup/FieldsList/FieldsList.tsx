import { useState, useEffect, useCallback } from "react";
import Pagination from "../../../shared/components/Pagination/Pagination";
import FieldListHeader from "./components/FieldListHeader/FieldListHeader";
import FieldListTable from "./components/FieldsListTable.tsx/FieldListTable";
import "./FieldsList.css";
import axiosInstance, { endpoints } from "../../../utils/axios";
import { IGetAllFieldsPayload } from "../utilities/models/create-field.model";
import { useSearchParams } from "react-router-dom";
import { useBreadcrumb } from "../../../store/breadcrumbContext";
import { ROUTES } from "../../../core/utilities/constants/routes";
import { ROUTE_LABELS } from "../../../shared/components/BreadCrumb/BreadCrumb";

export const getAllFields = (getAllFieldsPayload: IGetAllFieldsPayload) => {
  return axiosInstance.post(endpoints.fields.getAllFields, getAllFieldsPayload);
};

const FieldList = () => {

  const [searchParams, setSearchParams] = useSearchParams();

  // Read defaults from URL
  const defaultStatus = searchParams.get("status") || "active";
  const defaultSearch = searchParams.get("search") || "";
  const defaultPage = parseInt(searchParams.get("page") || "1", 10);
  const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10);

  const [currentPage, setCurrentPage] = useState(defaultPage); // Frontend uses 1-based pagination
  const [rowsPerPage, setRowsPerPage] = useState(defaultPageSize);
  const [searchParam, setSearchParam] = useState(defaultSearch);
  const [searchInput, setSearchInput] = useState(defaultSearch);
  const [sortBy, setSortBy] = useState("updatedAt");
  const [sortDir, setSortDir] = useState<"ASC" | "DESC">("DESC");
  const [isActive, setIsActive] = useState(defaultStatus);
  const [fields, setFields] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const { setBreadcrumbs } = useBreadcrumb();

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.FIELDS_SETUP],
        link: ROUTES.FIELDS_SETUP,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

  useEffect(() => {
    const urlStatus = searchParams.get("status") || "active";
    const urlSearch = searchParams.get("search") || "";
    const urlPage = parseInt(searchParams.get("page") || "1", 10);
    const urlPageSize = parseInt(searchParams.get("pageSize") || "25", 10);

    setIsActive(urlStatus);
    setSearchInput(urlSearch);
    setSearchParam(urlSearch);
    setCurrentPage(urlPage);
    setRowsPerPage(urlPageSize);
}, [searchParams]);

  // Debounce searchInput -> searchParam
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchParam(searchInput);
      setCurrentPage(1);
      setRowsPerPage(25);
      syncFiltersToUrl(isActive, searchInput, 1, 25);
    }, 1000); // 1 second debounce
    return () => clearTimeout(timer);
  }, [searchInput, isActive]);


  /**
   * Fetch all fields data
   */
  const fetchFields = async () => {
    try {
      setLoading(true);
      const payload: IGetAllFieldsPayload = {
        searchParam,
        isActive: isActive === "active",
        page: currentPage, // Send 1-based page to API
        pageSize: rowsPerPage,
        sortBy: sortBy,
        sortDir: sortDir,
      };

      const response = await getAllFields(payload);
      const res = response.data;

      if (res.rcode === 200) {
        setFields(res.rdata);
        setTotalRecords(res.pagination.totalRecords || 0);
        setTotalPages(res.pagination.totalPage || 1);
        // Verify response page matches requested page
        if (res.pagination.currentPage !== currentPage - 1) {
          console.warn(
            `API returned unexpected page: ${res.pagination.currentPage
            }, expected: ${currentPage - 1}`
          );
        }
      }
    } catch (error) {
      console.error("Error fetching fields:", error);
    } finally {
      setLoading(false);
    }
  }

  // Fetch fields when dependencies change
  useEffect(() => {
    fetchFields();
  }, [searchParam, sortBy, sortDir,currentPage, rowsPerPage, isActive]);

  // Debounced handler to prevent rapid state updates
  const debounce = (func: Function, delay: number) => {
    let timeoutId: NodeJS.Timeout;
    return (...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };


  const handleActiveFilterChange = useCallback(
    debounce((value: string) => {
      setIsActive(value); // "active" | "inactive"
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
    <div className="category-list-wrapper">
      <div>

        <FieldListHeader
          searchParam={searchInput}
          onSearchChange={setSearchInput}
          onActiveFilterChange={handleActiveFilterChange}
        />
        <FieldListTable
          FieldListData={fields}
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

export default FieldList;
