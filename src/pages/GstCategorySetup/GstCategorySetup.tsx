import { useState, useEffect } from "react";
import Pagination from "../../shared/components/Pagination/Pagination";
import GstCategorySetupList from "./component/GstCategorySetupList/GstCategorySetupList.tsx";
// import '../UnitMaster/UnitMaster.css'
import "./GstCategorySetup.css";
import {
  getStockCategories,
  StockCategory,
  StockCategoryResponse,
} from "./utilities/services/gst-category.service.tsx";
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";

export const GstCategorySetup = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [stockCategories, setStockCategories] = useState<StockCategory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [sort, setSort] = useState("DESC");
  const [isApiFailureOpen, setIsApiFailureOpen] = useState(false);
  const [responseData,setResponseData] = useState<any>(null);

    const { setBreadcrumbs } = useBreadcrumb(); 
        
          useEffect(() => {
            const breadcrumbs = [
              { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
              {
                label: ROUTE_LABELS[ROUTES.GST_CATEGORY_SETUP] ,
                link: ROUTES.GST_CATEGORY_SETUP ,
                active: true,
              },
            ];
            setBreadcrumbs(breadcrumbs);
          }, [setBreadcrumbs]);

  const fetchStockCategories = async () => {
    setIsLoading(true);
    try {
      const response = await getStockCategories({
        searchParam,
        isActive,
        page: currentPage,
        pageSize: rowsPerPage,
        sort,
      });

      const data: StockCategoryResponse = response.data;
      if (data.rcode !== 200) {
        setResponseData(data);
        setIsApiFailureOpen(true);
      }
      setStockCategories(data.rdata);
      setTotalPages(data.pagination.totalPage);
    } catch (error) {
      console.error("Error fetching stock categories:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStockCategories();
  }, [currentPage, rowsPerPage, searchParam, isActive, sort]);

  // Debounce searchInput -> searchParam
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchParam(searchInput);
      setCurrentPage(1);
    }, 1000); // 1 second debounce
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleRowsPerPageChange = (rows: number) => {
    setRowsPerPage(rows);
    setCurrentPage(1); // Reset to first page when changing rows per page
  };

  return (
    <main>

      <div className="unit-master-list-wrapper">
        <GstCategorySetupList
          stockCategories={stockCategories}
          isLoading={isLoading}
          onSearchChange={setSearchInput}
          onStatusChange={setIsActive}
          onSortChange={setSort}
        />

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          rowsPerPage={rowsPerPage}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
        />
       
      </div>
    </main>
  );
};
