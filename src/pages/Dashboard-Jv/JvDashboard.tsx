import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Tabs from "../../shared/components/Tab/Tabs";
import MetricsGrid from "../Home/components/Dashboard/MetricGrid/MetricsGrid.tsx";
import DashboardWidgets from "../Home/components/Dashboard/DashboardWidget/DashboardWidgets.tsx";
import { Pagination as PaginationModel } from "./models/Jv.model.ts";
import {
  CheckRolesAccessForLoggedInUser,
  ORG_ADMIN_ROLE,
} from "../../core/components/routes/RoleConstants.ts";
import Button from "../../shared/components/Buttons/Button.tsx";
import "./JvDashboard.css";
import JvList from "./Components/JvList/JvList.tsx";
import Pagination from "../../shared/components/Pagination/Pagination.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import {  useShortcutActions } from "../../shared/utilities/functions/useShortcutAction.ts";
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {EntityState, TabName} from "../../core/utilities/enums/core.enum.ts";
import {tabLabelMapJv, tabsJv} from "../../core/utilities/constants/Tabs-constants.tsx";
import {AddCircular} from "../../shared/utilities/assets/shared.assets.ts";

export const JvDashboard = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read defaults from URL (on initial load / back navigation)
  const defaultTab = searchParams.get("mainTab") || "Dashboard";
  const defaultPage = parseInt(searchParams.get("page") || "1", 10);
  const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10);

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [jvCurrentPage, setJvCurrentPage] = useState(defaultPage);
  const [jvRowsPerPage, setJvRowsPerPage] = useState(defaultPageSize);
  const [apiPagination, setApiPagination] = useState<PaginationModel | null>(null);

  const jvTotalPages = apiPagination?.totalPage || 1;
  const { setBreadcrumbs } = useBreadcrumb();

  /**
   * When searchParams change (like hitting back button),
   * update local states immediately
   */
  useEffect(() => {
    const urlTab = searchParams.get("mainTab") || "Dashboard";
    const urlPage = parseInt(searchParams.get("page") || "1", 10);
    const urlPageSize = parseInt(searchParams.get("pageSize") || "25", 10);
    setActiveTab(urlTab);
    setJvCurrentPage(urlPage);
    setJvRowsPerPage(urlPageSize);
  }, [searchParams]);

    // --- 🔹 Dynamic Breadcrumb Sync ---
    useEffect(() => {
        const baseCrumbs = [
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.JV_DASHBOARD], link: ROUTES.JV_DASHBOARD },
        ];

        const customLabel = tabLabelMapJv[activeTab];

        if (activeTab && activeTab !== TabName.DASHBOARD) {
            setBreadcrumbs([
                ...baseCrumbs,
                {
                    label: customLabel || activeTab,
                    link: `${ROUTES.JV_DASHBOARD}?mainTab=${activeTab}`,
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
    setJvCurrentPage(1);
    syncParamsToUrl({ mainTab: label, page: "1" });
  };

  const handleJvPageChange = (page: number) => {
    setJvCurrentPage(page);
    syncParamsToUrl({ page: String(page) });
  };

  const handleJvRowsChange = (rows: number) => {
    setJvRowsPerPage(rows);
    setJvCurrentPage(1);
    syncParamsToUrl({ pageSize: String(rows), page: "1" });
  };

  const addNewJvHandler = ()=> {
      navigate(`${ROUTES.JV_FORM}?mainTab=${activeTab}`);
  }

  useShortcutActions({
    'n': addNewJvHandler
  })


  return (
    <main className="dashboard-wrapper">
      <div className="dashboard-header">
        <Tabs
          tabs={tabsJv}
          paramKey="mainTab"
          onTabChange={handleTabChange}
        />
        {CheckRolesAccessForLoggedInUser([
          ORG_ADMIN_ROLE,
        ]) && (
          <Button
            onClick={addNewJvHandler}
            title="Alt+V then N"
          >
            Add New Jv<img src={AddCircular} height={28} />
          </Button>
        )}
      </div>

      {activeTab === "Dashboard" ? (
        <div className="dashboard-main-wrapper">
          <MetricsGrid />
            <DashboardWidgets resourceTypes={[EntityState.JOURNAL_DRAFT, EntityState.JOURNAL_APPROVED]}/>
          <div className="jv-dashboard-list-wrapper">
            <JvList
              currentPage={jvCurrentPage}
              rowsPerPage={jvRowsPerPage}
              onPaginationChange={setApiPagination}
            />
            <Pagination
              currentPage={jvCurrentPage}
              totalPages={jvTotalPages}
              rowsPerPage={jvRowsPerPage}
              onPageChange={handleJvPageChange}
              onRowsPerPageChange={handleJvRowsChange}
            />
          </div>
        </div>
      ) : (
        <div className="jv-dashboard-list-wrapper">
          <JvList
            currentPage={jvCurrentPage}
            rowsPerPage={jvRowsPerPage}
            onPaginationChange={setApiPagination}
          />
          <Pagination
            currentPage={jvCurrentPage}
            totalPages={jvTotalPages}
            rowsPerPage={jvRowsPerPage}
            onPageChange={handleJvPageChange}
            onRowsPerPageChange={handleJvRowsChange}
          />
        </div>
      )}
    </main>
  );
};
