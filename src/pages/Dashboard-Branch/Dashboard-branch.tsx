import { useState, useEffect } from "react";
import {useNavigate, useSearchParams } from "react-router-dom";
import Tabs from "../../shared/components/Tab/Tabs";
import MetricsGrid from "../Home/components/Dashboard/MetricGrid/MetricsGrid.tsx";
import DashboardWidgets from "../Home/components/Dashboard/DashboardWidget/DashboardWidgets.tsx";
import Pagination from "../../shared/components/Pagination/Pagination.tsx";
import DashBoardBranchList from "./Components/BranchList/BranchList.tsx";
import { Pagination as PaginationModel } from "./models/branch.model.ts";
import {
  BRANCH_DRAFT_ADD_ROLE,
  CheckRolesAccessForLoggedInUser,
  ORG_ADMIN_ROLE,
} from "../../core/components/routes/RoleConstants.ts";
import Button from "../../shared/components/Buttons/Button.tsx";
import "./Dashboard-Branch.css";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {CommonFlag, EntityState, TabName} from "../../core/utilities/enums/core.enum.ts";
import {tabLabelMap, tabs} from "../../core/utilities/constants/Tabs-constants.tsx";
import { AddCircular } from "../../shared/utilities/assets/shared.assets.ts";

export const BranchDashboard = () => {
  // Branch List tab pagination
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read defaults from URL (on initial load / back navigation)
  const defaultTab = searchParams.get("mainTab") || "Dashboard";
  const defaultPage = parseInt(searchParams.get("page") || "1", 10);
  const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10);

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [branchCurrentPage, setBranchCurrentPage] = useState(defaultPage);
  const [branchRowsPerPage, setBranchRowsPerPage] = useState(defaultPageSize);
  const [apiPagination, setApiPagination] = useState<PaginationModel | null>(
    null
  );
  const branchTotalPages = apiPagination?.totalPage || 1;
  const { setBreadcrumbs } = useBreadcrumb();

  // --- 🔹 Dynamic Breadcrumb Sync ---
  useEffect(() => {
    const baseCrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      { label: ROUTE_LABELS[ROUTES.BRANCH_DASHBOARD], link: ROUTES.BRANCH_DASHBOARD },
    ];

    const customLabel = tabLabelMap[activeTab];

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
      setBranchCurrentPage(urlPage);
      setBranchRowsPerPage(urlPageSize);
    }, [searchParams]);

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
    setBranchCurrentPage(1);
    syncParamsToUrl({ mainTab: label, page: "1" });
  };

  const handleBranchPageChange = (page: number) => {
    setBranchCurrentPage(page);
    syncParamsToUrl({ page: String(page) });
  };

  const handleBranchRowsChange = (rows: number) => {
    setBranchRowsPerPage(rows);
    setBranchCurrentPage(1);
    syncParamsToUrl({ pageSize: String(rows), page: "1" });
  };

  const addNewBranchHandler = () => {
    navigate(`${ROUTES.BRANCH_FORM}?mainTab=${activeTab}`);
    localStorage.removeItem("draftId");
  };

  return (
    <main className="dashboard-wrapper">
      <div className="dashboard-header">
        <Tabs
            tabs={tabs}
          paramKey="mainTab"
          onTabChange={handleTabChange}
        />
        {CheckRolesAccessForLoggedInUser([
          BRANCH_DRAFT_ADD_ROLE,
          ORG_ADMIN_ROLE,
        ]) && (
          <Button
            onClick={addNewBranchHandler}
          >
            Add New Branch <img src={AddCircular} height={28} />
          </Button>
        )}
      </div>

      {activeTab === "Dashboard" ? (
        <div className="dashboard-main-wrapper">
          <MetricsGrid />
          <DashboardWidgets resourceTypes={[EntityState.BRANCH_DRAFT, EntityState.BRANCH_APPROVED]} />
          <div className="customer-dashboard-list-wrapper">
            <DashBoardBranchList
              currentPage={branchCurrentPage}
              rowsPerPage={branchRowsPerPage}
              onPaginationChange={setApiPagination}

            />

            <Pagination
              currentPage={branchCurrentPage}
              totalPages={branchTotalPages}
              rowsPerPage={branchRowsPerPage}
              onPageChange={handleBranchPageChange}
              onRowsPerPageChange={handleBranchRowsChange}
            />
          </div>
        </div>
      ) : (
        <div className="customer-dashboard-list-wrapper">
          <DashBoardBranchList
            currentPage={branchCurrentPage}
            rowsPerPage={branchRowsPerPage}
            onPaginationChange={setApiPagination}

          />

          <Pagination
            currentPage={branchCurrentPage}
            totalPages={branchTotalPages}
            rowsPerPage={branchRowsPerPage}
            onPageChange={handleBranchPageChange}
            onRowsPerPageChange={handleBranchRowsChange}
          />
        </div>
      )}
    </main>
  );
};
