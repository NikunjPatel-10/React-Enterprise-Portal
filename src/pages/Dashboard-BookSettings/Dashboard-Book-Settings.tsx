import {useState, useEffect} from "react";
import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import Tabs from "../../shared/components/Tab/Tabs";
import MetricsGrid from "../Home/components/Dashboard/MetricGrid/MetricsGrid.tsx";
import DashboardWidgets from "../Home/components/Dashboard/DashboardWidget/DashboardWidgets.tsx";
import Pagination from "../../shared/components/Pagination/Pagination.tsx";
import {Pagination as PaginationModel} from "./models/book-settings.model.ts";
import {
    CheckRolesAccessForLoggedInUser,
    ORG_ADMIN_ROLE
} from "../../core/components/routes/RoleConstants.ts";
import Button from "../../shared/components/Buttons/Button.tsx";
import "./Dashboard-Book-Settings.css"
import DashBoardBookSettingList from "./Components/BookSettingsList/BookSettingsList.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {tabLabelMap, tabLabelMapBook, tabsBook} from "../../core/utilities/constants/Tabs-constants.tsx";
import {CommonFlag, EntityState, TabName} from "../../core/utilities/enums/core.enum.ts";
import {AddCircular} from "../../shared/utilities/assets/shared.assets.ts";

export const BookSettingsDashboard = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    // Read defaults from URL (on initial load / back navigation)
    const defaultTab = searchParams.get("mainTab") || "Dashboard";
    const defaultPage = parseInt(searchParams.get("page") || "1", 10);
    const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10);
    const [activeTab, setActiveTab] = useState(defaultTab);
    // Branch List tab pagination
    const [bookSettingCurrentPage, setBookSettingCurrentPage] = useState(defaultPage);
    const [bookSettingRowsPerPage, setBookSettingRowsPerPage] = useState(defaultPageSize);
    const [apiPagination, setApiPagination] = useState<PaginationModel | null>(null);

    // Use API pagination data if available, otherwise fallback to default
    const booksSettingTotalPage = apiPagination?.totalPage || 1;

    const { setBreadcrumbs } = useBreadcrumb();

    // --- 🔹 Dynamic Breadcrumb Sync ---
    useEffect(() => {
        const baseCrumbs = [
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.BOOK_SETTINGS], link: ROUTES.BOOK_SETTINGS },
        ];

        const customLabel = tabLabelMapBook[activeTab];

        if (activeTab && activeTab !== TabName.DASHBOARD) {
            setBreadcrumbs([
                ...baseCrumbs,
                {
                    label: customLabel || activeTab,
                    link: `${ROUTES.BRANCH_DASHBOARD}?mainTab=${activeTab}`,
                    active: true,
                },
            ]);
        } else {
            // Home > Branch
            setBreadcrumbs(
                baseCrumbs.map((c, i) => ({
                    ...c,
                    active: i === baseCrumbs.length - 1,
                }))
            );
        }
    }, [activeTab, setBreadcrumbs]);


    /**
   * When searchParams change (like hitting back button),
   * update local states immediately
   */
    useEffect(() => {
        const urlTab = searchParams.get("mainTab") || "Dashboard";
        const urlPage = parseInt(searchParams.get("page") || "1", 10);
        const urlPageSize = parseInt(searchParams.get("pageSize") || "25", 10);
    
        setActiveTab(urlTab);
        setBookSettingCurrentPage(urlPage);
        setBookSettingRowsPerPage(urlPageSize);
      }, [searchParams]);


       // --- Keep URL in sync ---
       const syncParamsToUrl = (
        updates: Record<string, string>
      ) => {
        setSearchParams((prev) => {
          const newParams = new URLSearchParams(prev);
          Object.entries(updates).forEach(([key, value]) => {
            newParams.set(key, value);
          });
          return newParams;
        });
      };

  
    const handleTabChange = (label: string) => {
        setActiveTab(label);
        setBookSettingCurrentPage(1); 
        syncParamsToUrl({ mainTab: label, page: "1" });
    };

    const handlebookSettingPageChange = (page: number) => {
        setBookSettingCurrentPage(page);
        syncParamsToUrl({ page: String(page) });
      };
    
      const handleBookSettingRowsChange = (rows: number) => {
        setBookSettingRowsPerPage(rows);
        setBookSettingCurrentPage(1);
        syncParamsToUrl({ pageSize: String(rows), page: "1" });
      };


    return (
        <main className="dashboard-wrapper">
            <div className="dashboard-header">
                <Tabs
                    tabs={tabsBook}
                    paramKey="mainTab"
                    onTabChange={handleTabChange}
                />
                {CheckRolesAccessForLoggedInUser([ORG_ADMIN_ROLE]) &&(
                    <Button onClick={()=>{navigate(`${ROUTES.BOOKS_SETTING_FORM}?mainTab=${activeTab}`);
                }} >
                        Add New Book Setting <img src={AddCircular} height={28} />

                        </Button>)}
            </div>

            {activeTab === "Dashboard" ? (
                <div className="dashboard-main-wrapper">
                    <MetricsGrid/>
                    <DashboardWidgets resourceTypes={[EntityState.BOOK_SETTING]}/>
                    <div className="customer-dashboard-list-wrapper">
                        <DashBoardBookSettingList
                            currentPage={bookSettingCurrentPage}
                            rowsPerPage={bookSettingRowsPerPage}
                            onPaginationChange={setApiPagination}
                        />
                  
                    <Pagination
                        currentPage={bookSettingCurrentPage}
                        totalPages={booksSettingTotalPage}
                        rowsPerPage={bookSettingRowsPerPage}
                        onPageChange={handlebookSettingPageChange}
                        onRowsPerPageChange={handleBookSettingRowsChange}
                    />
                      </div>
                </div>
            ) : (
                <div className="customer-dashboard-list-wrapper">
                    <DashBoardBookSettingList
                        currentPage={bookSettingCurrentPage}
                        rowsPerPage={bookSettingRowsPerPage}
                        onPaginationChange={setApiPagination}

                    />

                    <Pagination
                        currentPage={bookSettingCurrentPage}
                        totalPages={booksSettingTotalPage}
                        rowsPerPage={bookSettingRowsPerPage}
                        onPageChange={handlebookSettingPageChange}
                        onRowsPerPageChange={handleBookSettingRowsChange}
                    />
                </div>
            )}
        </main>
    );
};
