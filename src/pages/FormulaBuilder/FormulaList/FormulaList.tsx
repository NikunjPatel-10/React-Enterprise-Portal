import { useState, useEffect, useCallback } from "react";
import Pagination from "../../../shared/components/Pagination/Pagination";

import "./FormulaList.css";
import axiosInstance, { endpoints } from "../../../utils/axios";

import { IGetAllFormulasPayload } from "../utilities/models/formula.model";
import FormulaListHeader from "./components/FormulaListHeader/FormulaListHeader";
import FormulaListTable from "./components/FormulaListTable.tsx/FormulaListTable";
import { useBreadcrumb } from "../../../store/breadcrumbContext";
import { ROUTE_LABELS } from "../../../shared/components/BreadCrumb/BreadCrumb";
import { ROUTES } from "../../../core/utilities/constants/routes";

export const getAllFormulas = (getAllFormulasPayload: any) => {
  return axiosInstance.post(endpoints.formula.getAll, getAllFormulasPayload);
};

const FormulaList = () => {
  const [currentPage, setCurrentPage] = useState(1); // Frontend uses 1-based pagination
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [searchParam, setSearchParam] = useState("");
  const [searchInput, setSearchInput] = useState("");
    const [sortBy, setSortBy] = useState("updatedAt");
    const [sortDir, setSortDir] = useState<"ASC" | "DESC">("DESC");
  const [isActive, setIsActive] = useState(true);
  const [formulas, setFormulas] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [isApiFailureOpen, setIsApiFailureOpen] = useState(false);
const [responseData,setResponseData] = useState(null);

 const { setBreadcrumbs } = useBreadcrumb(); 
  
    useEffect(() => {
      const breadcrumbs = [
        { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
        {
          label: ROUTE_LABELS[ROUTES.FORMULA_SETUP] ,
          link: ROUTES.FORMULA_SETUP ,
          active: true,
        },
      ];
      setBreadcrumbs(breadcrumbs);
    }, [setBreadcrumbs]);


  /**
   * Fetch all formulas data
   */
  const fetchFormulas = useCallback(async () => {
    try {
      setLoading(true);
      const payload: IGetAllFormulasPayload = {
        searchParam,
        isActive,
        page: currentPage, // Send 1-based page to API
        pageSize: rowsPerPage,
          sortBy: sortBy,
          sortDir: sortDir,
      };

      const response = await getAllFormulas(payload);
      const res = response.data;

      if (res.rcode === 200) {
        setFormulas(res.rdata);
        setTotalRecords(res.pagination.totalRecords || 0);
        setTotalPages(res.pagination.totalPage || 1);
        // Verify response page matches requested page
        if (res.pagination.currentPage !== currentPage - 1) {
          console.warn(
            `API returned unexpected page: ${
              res.pagination.currentPage
            }, expected: ${currentPage - 1}`
          );
        }
      }
      if (res.rcode !== 200) {
        setResponseData(res)
        setIsApiFailureOpen(true);
      }
    } catch (error) {
      console.error("Error fetching formulas:", error);
    } finally {
      setLoading(false);
    }
  }, [searchParam, sortBy, sortDir,currentPage, rowsPerPage, isActive]);

  // Fetch formulas when dependencies change
  useEffect(() => {
    fetchFormulas();
  }, [fetchFormulas]);

  // Debounced handler to prevent rapid state updates
  const debounce = (func: Function, delay: number) => {
    let timeoutId: any;
    return (...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };

  // Debounce searchInput -> searchParam
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchParam(searchInput);
      setCurrentPage(1);
    }, 1000); // 1 second debounce
    return () => clearTimeout(timer);
  }, [searchInput]);


  const handleActiveFilterChange = useCallback(
    debounce((value: boolean) => {
      setIsActive(value);
      setCurrentPage(1);
    }, 300),
    []
  );




  return (
    <div className="formula-list-wrapper">
      <div>

      <FormulaListHeader
        searchParam={searchInput}
        onSearchChange={setSearchInput}
        onActiveFilterChange={handleActiveFilterChange}
        />
      <FormulaListTable
        FormulaListData={formulas}
        loading={loading}
        onSortChange={setSortDir}
        setSortBy={setSortBy}
        />
        </div>
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        rowsPerPage={rowsPerPage}
        onPageChange={(page) => setCurrentPage(Math.max(1, page))} // Ensure page >= 1
        onRowsPerPageChange={(rows) => {
          setRowsPerPage(rows);
          setCurrentPage(1);
        }}
      />
      
    </div>
  );
};

export default FormulaList;
