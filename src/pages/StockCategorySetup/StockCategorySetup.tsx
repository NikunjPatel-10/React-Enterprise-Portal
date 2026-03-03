import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Pagination from "../../shared/components/Pagination/Pagination";
import StockCategorySetupList from "./component/StockCategorySetupList/StockCategorySetupList.tsx";
import "./StockCategorySetup.css";
import {
  getStockCategories,
  StockCategory,
  StockCategoryResponse,
} from "./utilities/services/stock-category.service";
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";

export const StockCategorySetup = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read defaults from URL
  const defaultStatus = searchParams.get("status") || "active";
  const defaultSearch = searchParams.get("search") || "";
  const defaultPage = parseInt(searchParams.get("page") || "1", 10);
  const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10);

  const [currentPage, setCurrentPage] = useState(defaultPage);
  const [rowsPerPage, setRowsPerPage] = useState(defaultPageSize);
  const [totalPages, setTotalPages] = useState(1);
  const [stockCategories, setStockCategories] = useState<StockCategory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchParam, setSearchParam] = useState(defaultSearch);
  const [searchInput, setSearchInput] = useState(defaultSearch);
  const [isActive, setIsActive] = useState(defaultStatus);
  const [sortBy, setSortBy] = useState("updatedAt");
  const [sortDir, setSortDir] = useState<"ASC" | "DESC">("DESC");

  const { setBreadcrumbs } = useBreadcrumb();

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.STOCK_CATEGORY_SETUP],
        link: ROUTES.STOCK_CATEGORY_SETUP,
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


  useEffect(() => {
    fetchStockCategories();
  }, [currentPage, rowsPerPage, searchParam, isActive, sortBy,sortDir]);

  // Debounce searchInput -> searchParam
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== searchParam) {
        setSearchParam(searchInput);
        setCurrentPage(1);
        syncFiltersToUrl(isActive, searchInput, 1, rowsPerPage);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);


  const fetchStockCategories = async () => {
    setIsLoading(true);
    try {
      const response = await getStockCategories({
        searchParam,
        isActive: isActive === "active",
        page: currentPage,
        pageSize: rowsPerPage,
        sortBy:sortBy,
        sortDir:sortDir,
      });

      const data: StockCategoryResponse = response.data;
      setStockCategories(data.rdata);
      setTotalPages(data.pagination.totalPage);
    } catch (error) {
      console.error("Error fetching stock categories:", error);
    } finally {
      setIsLoading(false);
    }
  };


  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    syncFiltersToUrl(isActive, searchInput, page, rowsPerPage);
  };

  const handleRowsPerPageChange = (rows: number) => {
    setRowsPerPage(rows);
    setCurrentPage(1);
    syncFiltersToUrl(isActive, searchInput, 1, rows);
  };

  const handleActiveFilterChange =
    (value: string) => {
      setIsActive(value);
      setCurrentPage(1);
      syncFiltersToUrl(value, searchInput, 1, 25);
    }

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
    <>


      <div className="unit-master-list-wrapper">
        <StockCategorySetupList
          stockCategories={stockCategories}
          isLoading={isLoading}
          onSearchChange={setSearchInput}
          onActiveFilterChange={handleActiveFilterChange}
          onSortChange={setSortDir}
          setSortBy={setSortBy}
        />

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          rowsPerPage={rowsPerPage}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
        />
      </div>
    </>
  );
};
