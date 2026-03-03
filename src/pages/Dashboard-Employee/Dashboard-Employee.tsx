import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Tabs from "../../shared/components/Tab/Tabs";
import MetricsGrid from "../Home/components/Dashboard/MetricGrid/MetricsGrid.tsx";
import DashboardWidgets from "../Home/components/Dashboard/DashboardWidget/DashboardWidgets.tsx";
import { Pagination as PaginationModel } from "./models/employee.model.ts";
import {
  CheckRolesAccessForLoggedInUser,
  EMPLOYEE_DRAFT_ADD_ROLE,
  ORG_ADMIN_ROLE,
} from "../../core/components/routes/RoleConstants.ts";
import Button from "../../shared/components/Buttons/Button.tsx";
import "./Dashboard-Employee.css";
import Pagination from "../../shared/components/Pagination/Pagination.tsx";
import EmployeeList from "./Components/EmployeeList/EmployeeList.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import {CommonFlag, EntityState, TabName} from "../../core/utilities/enums/core.enum.ts";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {tabLabelMapEmployee, tabsEmployee} from "../../core/utilities/constants/Tabs-constants.tsx";
import { AddCircular } from "../../shared/utilities/assets/shared.assets.ts";

export const EmployeeDashboard = () => {

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read defaults from URL (on initial load / back navigation)
  const defaultTab = searchParams.get("mainTab") || CommonFlag.DASHBOARD;
  const defaultPage = parseInt(searchParams.get("page") || "1", 10);
  const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10);

  const [activeTab, setActiveTab] = useState(defaultTab);
  // Customer List tab pagination
  const [employeeCurrentPage, setEmployeeCurrentPage] = useState(defaultPage);
  const [employeeRowsPerPage, setEmployeeRowsPerPage] = useState(defaultPageSize);
  const [apiPagination, setApiPagination] = useState<PaginationModel | null>( null)
  // Use API pagination data if available, otherwise fallback to default
  const employeeTotalPages = apiPagination?.totalPage || 1;
  const { setBreadcrumbs } = useBreadcrumb();


  // --- 🔹 Dynamic Breadcrumb Sync ---
  useEffect(() => {
    const baseCrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      { label: ROUTE_LABELS[ROUTES.EMPLOYEE_DASHBOARD], link: ROUTES.EMPLOYEE_DASHBOARD },
    ];

    const customLabel = tabLabelMapEmployee[activeTab];

    if (activeTab && activeTab !== TabName.DASHBOARD) {
      setBreadcrumbs([
        ...baseCrumbs,
        {
          label: customLabel || activeTab,
          link: `${ROUTES.EMPLOYEE_DASHBOARD}?mainTab=${activeTab}`,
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
      setEmployeeCurrentPage(urlPage);
      setEmployeeRowsPerPage(urlPageSize);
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
  setEmployeeCurrentPage(1);
  syncParamsToUrl({ mainTab: label, page: "1" });
};


  const handleEmployeePageChange = (page: number) => {
    setEmployeeCurrentPage(page);
    syncParamsToUrl({ page: String(page) });
  };

  const handleEmployeeRowsChange = (rows: number) => {
    setEmployeeRowsPerPage(rows);
    setEmployeeCurrentPage(1);
    syncParamsToUrl({ pageSize: String(rows), page: "1" });
  };

  const addNewEmployeeHandler = () => {
    navigate(`${ROUTES.EMPLOYEE_FORM}?mainTab=${activeTab}`);
    localStorage.removeItem("draftId");
  };



  return (
    <main className="dashboard-wrapper">
      <div className="dashboard-header">
        <Tabs
          tabs={tabsEmployee}
          paramKey="mainTab"
          onTabChange={handleTabChange}
        />
        {CheckRolesAccessForLoggedInUser([
          EMPLOYEE_DRAFT_ADD_ROLE,
          ORG_ADMIN_ROLE,
        ]) && (
          <Button
            onClick={addNewEmployeeHandler}
          >
            Add New Employee <img src={AddCircular} height={28} />
          </Button>
        )}
      </div>

      {activeTab === CommonFlag.DASHBOARD ? (
        <div className="dashboard-main-wrapper">
          <MetricsGrid />
          <DashboardWidgets resourceTypes={[EntityState.EMPLOYEE_DRAFT, EntityState.EMPLOYEE_APPROVED]} />
          <div className="customer-dashboard-list-wrapper">
            <EmployeeList
              currentPage={employeeCurrentPage}
              rowsPerPage={employeeRowsPerPage}
              onPaginationChange={setApiPagination}
            />

            <Pagination
              currentPage={employeeCurrentPage}
              totalPages={employeeTotalPages}
              rowsPerPage={employeeRowsPerPage}
              onPageChange={handleEmployeePageChange}
              onRowsPerPageChange={handleEmployeeRowsChange}
            />
          </div>
        </div>
      ) : (
        <div className="customer-dashboard-list-wrapper">
          <EmployeeList
            currentPage={employeeCurrentPage}
            rowsPerPage={employeeRowsPerPage}
            onPaginationChange={setApiPagination}
          />

          <Pagination
            currentPage={employeeCurrentPage}
            totalPages={employeeTotalPages}
            rowsPerPage={employeeRowsPerPage}
            onPageChange={handleEmployeePageChange}
            onRowsPerPageChange={handleEmployeeRowsChange}
          />
        </div>
      )}
    </main>
  );
};
