
import { useSearchParams } from 'react-router-dom'
import Pagination from '../../../../shared/components/Pagination/Pagination'
import './CategoryList.css'
import CategoryListHeader from './CategoryListHeader/CategoryListHeader'
import CategoryListTable from './CategoryListTable.tsx/CategoryListTable'
import { useCallback, useEffect, useState } from 'react'
import { CommonFlag } from '../../../../core/utilities/enums/core.enum'
import { IGetAllCategoryPayload } from '../../utilities/models/category.model'
import { getAllCategory } from '../../utilities/services/category.service'



const CategoryList = () => {
 const [searchParams, setSearchParams] = useSearchParams();

  // Read defaults from URL (on initial load / back navigation)
  const defaultStatus = searchParams.get("status") || 'active';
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
  const [categoryListData, setCategoryListData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);

  /**
   * When searchParams change (like hitting back button),
   * update local states immediately
   */
  useEffect(() => {
    const urlStatus = searchParams.get("status") || 'active' ;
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
      const payload: IGetAllCategoryPayload = {
        searchParam,
        isActive: isActive === 'active' ? 'ACTIVE' : 'INACTIVE',
        isImportant: isImportant ? CommonFlag.YES : null,
        page: currentPage,
        pageSize: rowsPerPage,
          sortBy: sortBy,
          sortDir: sortDir,
      };

      const response = await getAllCategory(payload);
      const res = response.data;

      if (res.rcode === 200) {
        setCategoryListData(res.rdata);
        setTotalPages(res.pagination.totalPage || 1);
      }
    } catch (error) {
      console.error("Error fetching fields:", error);
    } finally {
      setLoading(false);
    }
  }, [searchParam, sortBy, sortDir,currentPage, rowsPerPage, isActive, isImportant]);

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
    <div className='category-main-list-wrapper'>
      <div>
      <CategoryListHeader
         searchParam={searchInput}
         status={isActive}
         onSearchChange={setSearchInput}
         onActiveFilterChange={handleActiveFilterChange}
         setIsImportant={setIsImportant}
         isImportant={isImportant} 
      />
        <CategoryListTable 
          categoryListData={categoryListData}
          loading={loading}
          setSortBy={setSortBy}
          onSortChange={setSortDir}
          onRefreshApi={fetchFields} />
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
  )
}

export default CategoryList