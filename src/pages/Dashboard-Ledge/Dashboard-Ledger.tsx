import {useState, useEffect} from "react";
import { useNavigate, useSearchParams} from "react-router-dom";
import Tabs from "../../shared/components/Tab/Tabs.tsx";
import MetricsGrid from "../Home/components/Dashboard/MetricGrid/MetricsGrid.tsx";
import DashboardWidgets from "../Home/components/Dashboard/DashboardWidget/DashboardWidgets.tsx";
import Pagination from "../../shared/components/Pagination/Pagination.tsx";
import DashBoardLedgerList from "./components/LedgerList/LedgerList.tsx";
import {
    BRANCH_DRAFT_ADD_ROLE,
    CheckRolesAccessForLoggedInUser,
    ORG_ADMIN_ROLE
} from "../../core/components/routes/RoleConstants.ts";
import Button from "../../shared/components/Buttons/Button.tsx";
import "./Dashboard-Ledger.css"
import { IPagination } from "./models/ledger.model.ts";
import {CommonFlag, EntityState, TabName} from "../../core/utilities/enums/core.enum.ts";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {
    tabLabelMapLedger,
        tabsLedger
} from "../../core/utilities/constants/Tabs-constants.tsx";
import { AddCircular } from "../../shared/utilities/assets/shared.assets.ts";

export const LedgerDashboard = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    // Read defaults from URL (on initial load / back navigation)
    const defaultTab = searchParams.get("mainTab") || CommonFlag.DASHBOARD;
    const defaultPage = parseInt(searchParams.get("page") || "1", 10);
    const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10);
    const [activeTab, setActiveTab] = useState(defaultTab);
    // Ledger List tab pagination
    const [ledgerCurrentPage, setLedgerCurrentPage] = useState(defaultPage);
    const [ledgerRowsPerPage, setLedgerRowsPerPage] = useState(defaultPageSize);
    const [apiPagination, setApiPagination] = useState<IPagination | null>(null);

    // Use API pagination data if available, otherwise fallback to default
    const ledgerTotalPages = apiPagination?.totalPage || 1;

    const { setBreadcrumbs } = useBreadcrumb(); // Add breadcrumb hook


    // --- 🔹 Dynamic Breadcrumb Sync ---
    useEffect(() => {
        const baseCrumbs = [
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.LEDGER_DASHBOARD], link: ROUTES.LEDGER_DASHBOARD },
        ];

        const customLabel = tabLabelMapLedger[activeTab];

        if (activeTab && activeTab !== TabName.DASHBOARD) {
            setBreadcrumbs([
                ...baseCrumbs,
                {
                    label: customLabel || activeTab,
                    link: `${ROUTES.LEDGER_DASHBOARD}?mainTab=${activeTab}`,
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
        setLedgerCurrentPage(urlPage);
        setLedgerRowsPerPage(urlPageSize);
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
        setLedgerCurrentPage(1); // reset pagination on tab switch
        syncParamsToUrl({ mainTab: label, page: "1" });
    };

    const handleLedgerPageChange = (page: number) => {
        setLedgerCurrentPage(page);
        syncParamsToUrl({ page: String(page) });
      };

      const handleLedgerRowsChange = (rows: number) => {
        setLedgerRowsPerPage(rows);
        setLedgerCurrentPage(1);
        syncParamsToUrl({ pageSize: String(rows), page: "1" });
      };


    return (
        <main className="dashboard-wrapper">
            <div className="dashboard-header">
                <Tabs
                    tabs={tabsLedger}
                    paramKey="mainTab"
                    onTabChange={handleTabChange}
                />
                {CheckRolesAccessForLoggedInUser([BRANCH_DRAFT_ADD_ROLE, ORG_ADMIN_ROLE]) &&(<Button onClick={()=>{ navigate(`${ROUTES.CREATE_LEDGER}?mainTab=${activeTab}`);}} >
                    Add New Ledger<img src={AddCircular} height={28} /></Button>)}
            </div>

            {activeTab === CommonFlag.DASHBOARD ? (
                <div className="dashboard-main-wrapper">
                    <MetricsGrid/>
                    <DashboardWidgets resourceTypes={[EntityState.LEDGER_ACCOUNT]}/>
                    <div className="customer-dashboard-list-wrapper">
                        <DashBoardLedgerList
                            currentPage={ledgerCurrentPage}
                            rowsPerPage={ledgerRowsPerPage}
                            onPaginationChange={setApiPagination}
                        />

                    <Pagination
                        currentPage={ledgerCurrentPage}
                        totalPages={ledgerTotalPages}
                        rowsPerPage={ledgerRowsPerPage}
                        onPageChange={handleLedgerPageChange}
                        onRowsPerPageChange={handleLedgerRowsChange}
                    />
                </div>
                  </div>
            ) : (
                <div className="customer-dashboard-list-wrapper">
                    <DashBoardLedgerList
                        currentPage={ledgerCurrentPage}
                        rowsPerPage={ledgerRowsPerPage}
                        onPaginationChange={setApiPagination} 
                    />
                    <Pagination
                        currentPage={ledgerCurrentPage}
                        totalPages={ledgerTotalPages}
                        rowsPerPage={ledgerRowsPerPage}
                        onPageChange={handleLedgerPageChange}
                        onRowsPerPageChange={handleLedgerRowsChange}
                    />
                </div>
            )}
        </main>
    );
};
