import {useState, useEffect} from "react";
import {useNavigate, useSearchParams} from "react-router-dom";
import Tabs from "../../shared/components/Tab/Tabs";
import MetricsGrid from "../Home/components/Dashboard/MetricGrid/MetricsGrid.tsx";
import DashboardWidgets from "../Home/components/Dashboard/DashboardWidget/DashboardWidgets.tsx";
import Pagination from "../../shared/components/Pagination/Pagination.tsx";
import {Pagination as PaginationModel} from "./models/system-user.model.ts";
import {
    CheckRolesAccessForLoggedInUser,
    ORG_ADMIN_ROLE, SYSTEM_USER_ADD_ROLE
} from "../../core/components/routes/RoleConstants.ts";
import Button from "../../shared/components/Buttons/Button.tsx";
import "./Dashboard-System-User.css"
import SystemUserList from "./Components/SystemUserList/SystemUserList.tsx";
import {CommonFlag, EntityState, TabName} from "../../core/utilities/enums/core.enum.ts";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {
    tabLabelMapSystemUser,
    tabsSystemUser
} from "../../core/utilities/constants/Tabs-constants.tsx";
import { AddCircular } from "../../shared/utilities/assets/shared.assets.ts";

export const SystemUserDashboard = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    // Read defaults from URL (on initial load / back navigation)
    const defaultTab = searchParams.get("mainTab") || CommonFlag.DASHBOARD;
    const defaultPage = parseInt(searchParams.get("page") || "1", 10);
    const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10);

    // ---State---
    const [activeTab, setActiveTab] = useState(defaultTab);
    const [systemUserCurrentPage, setSystemUserCurrentPage] = useState(defaultPage);
    const [systemUserRowsPerPage, setSystemUserRowsPerPage] = useState(defaultPageSize);
    const [apiPagination, setApiPagination] = useState<PaginationModel | null>(null);

    // Use API pagination data if available, otherwise fallback to default
    const systemUserTotalPage = apiPagination?.totalPage || 1;

    const { setBreadcrumbs } = useBreadcrumb();

    // --- 🔹 Dynamic Breadcrumb Sync ---
    useEffect(() => {
        const baseCrumbs = [
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.SYSTEM_USER_DASHBOARD], link: ROUTES.SYSTEM_USER_DASHBOARD },
        ];

        const customLabel = tabLabelMapSystemUser[activeTab];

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
    const urlTab = searchParams.get("mainTab") || CommonFlag.DASHBOARD;
    const urlPage = parseInt(searchParams.get("page") || "1", 10);
    const urlPageSize = parseInt(searchParams.get("pageSize") || "25", 10);

    setActiveTab(urlTab);
    setSystemUserCurrentPage(urlPage);
    setSystemUserRowsPerPage(urlPageSize);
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
    setSystemUserCurrentPage(1); 
    syncParamsToUrl({ mainTab: label, page: "1" });
  };

  const handleSystemUserPageChange = (page: number) => {
    setSystemUserCurrentPage(page);
    syncParamsToUrl({ page: String(page) });
  };

  const handleSystemUserRowsChange = (rows: number) => {
    setSystemUserRowsPerPage(rows);
    setSystemUserCurrentPage(1);
    syncParamsToUrl({ pageSize: String(rows), page: "1" });
  };


    return (
        <main className="dashboard-wrapper">
            <div className="dashboard-header">
                <Tabs
                    tabs={tabsSystemUser}
                    paramKey="mainTab"
                    onTabChange={handleTabChange}
                />
                {CheckRolesAccessForLoggedInUser([SYSTEM_USER_ADD_ROLE, ORG_ADMIN_ROLE]) &&(<Button onClick={()=>{
                    navigate(`${ROUTES.CREATE_SYSTEM_USER}?mainTab=${activeTab}`);
                }} >
                    Add New System User <img src={AddCircular} height={28} /></Button>)}
            </div>

            {activeTab === CommonFlag.DASHBOARD ? (
                <div className="dashboard-main-wrapper">
                    <MetricsGrid/>
                    <DashboardWidgets resourceTypes={[EntityState.TENENT_USER]}/>
                    <div className="customer-dashboard-list-wrapper">
                        <SystemUserList
                            currentPage={systemUserCurrentPage}
                            rowsPerPage={systemUserRowsPerPage}
                            onPaginationChange={setApiPagination}
                        />
                  
                    <Pagination
                        currentPage={systemUserCurrentPage}
                        totalPages={systemUserTotalPage}
                        rowsPerPage={systemUserRowsPerPage}
                        onPageChange={handleSystemUserPageChange}
                        onRowsPerPageChange={handleSystemUserRowsChange}
                    />
                      </div>
                </div>
            ) : (
                <div className="customer-dashboard-list-wrapper">
                    <SystemUserList
                        currentPage={systemUserCurrentPage}
                        rowsPerPage={systemUserRowsPerPage}
                        onPaginationChange={setApiPagination}
                    />

                    <Pagination
                        currentPage={systemUserCurrentPage}
                        totalPages={systemUserTotalPage}
                        rowsPerPage={systemUserRowsPerPage}
                        onPageChange={handleSystemUserPageChange}
                        onRowsPerPageChange={handleSystemUserRowsChange}
                    />
                </div>
            )}
        </main>
    );
};
