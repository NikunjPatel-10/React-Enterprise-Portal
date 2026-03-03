import {useState, useEffect, useCallback} from "react";
import Pagination from "../../shared/components/Pagination/Pagination";
import './GstGroupSetup.css'
import {
    getGstGroupListApi,
    GstGroupModelList,
    GstGroupResponse
} from "./utilities/services/gst-group.service.tsx";
import {useSearchParams} from "react-router-dom";
import GstGroupSetupListHeader from "./component/GstGroupSetupList/GstGroupSetupListHeader/GstGroupSetupListHeader.tsx";
import GstGroupSetupListTable from "./component/GstGroupSetupListTable/GstGroupSetupListTable.tsx";
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";


export const GstGroupSetup = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const defaultStatus = searchParams.get("status") || "active";
    const defaultSearch = searchParams.get("search") || "";
    const defaultPage = parseInt(searchParams.get("page") || "1", 10);
    const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10);
    const [totalPages, setTotalPages] = useState(1);
    const [gstGroup, setGstGroup] = useState<GstGroupModelList[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(defaultPage);
    const [rowsPerPage, setRowsPerPage] = useState(defaultPageSize);
    const [searchInput, setSearchInput] = useState(defaultSearch);
    const [searchParam, setSearchParam] = useState(defaultSearch);
    const [sortBy, setSortBy] = useState("updatedAt");
    const [sortDir, setSortDir] = useState<"ASC" | "DESC">("DESC");
    const [isActive, setIsActive] = useState(defaultStatus); // "active" | "inactive"

      const { setBreadcrumbs } = useBreadcrumb(); 
      
        useEffect(() => {
          const breadcrumbs = [
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            {
              label: ROUTE_LABELS[ROUTES.GST_GROUP_SETUP] ,
              link: ROUTES.GST_GROUP_SETUP ,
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


    const fetchGstGroupApi = async () => {
        setIsLoading(true);
        try {
            const response = await getGstGroupListApi({
                searchParam,
                isActive: isActive === "active",
                page: currentPage,
                pageSize: rowsPerPage,
                sortBy: sortBy,
                sortDir: sortDir,
            });

            const data: GstGroupResponse = response.data;
            setGstGroup(data.rdata);
            setTotalPages(data.pagination.totalPage);
        } catch (error) {
            console.error("Error fetching stock categories:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchGstGroupApi();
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


    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        syncFiltersToUrl(isActive, searchInput, page, rowsPerPage);
    };

    const handleRowsPerPageChange = (rows: number) => {
        setRowsPerPage(rows);
        setCurrentPage(1); // Reset to first page when changing rows per page
        syncFiltersToUrl(isActive, searchInput, 1, rows);
    };


    const handleActiveFilterChange = (value: string) => {
        setIsActive(value);
        setCurrentPage(1);
        syncFiltersToUrl(value, searchInput, 1, 25);
    };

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
            <div className='unit-master-list-wrapper'>
                <div>
                <GstGroupSetupListHeader
                    searchParam={searchInput}
                    status={isActive}
                    onSearchChange={setSearchInput}
                    onActiveFilterChange={handleActiveFilterChange}

                />
                <GstGroupSetupListTable
                    gstGroup={gstGroup}
                    isLoading={isLoading}
                    onSortChange={setSortDir}
                    setSortBy={setSortBy}
                />
</div>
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
