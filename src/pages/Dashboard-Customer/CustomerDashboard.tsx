import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Tabs from "../../shared/components/Tab/Tabs";
import MetricsGrid from "../Home/components/Dashboard/MetricGrid/MetricsGrid.tsx";
import DashboardWidgets from "../Home/components/Dashboard/DashboardWidget/DashboardWidgets.tsx";
import { CustomerData, Pagination as PaginationModel } from "./models/customer.model.ts";
import {
  CheckRolesAccessForLoggedInUser,
  CUSTOMER_DRAFT_ADD_ROLE,
  ORG_ADMIN_ROLE,
} from "../../core/components/routes/RoleConstants.ts";
import Button from "../../shared/components/Buttons/Button.tsx";
import "./CustomerDashboard.css";
import CustomerList from "./Components/CustomerList/CustomerList.tsx";
import Pagination from "../../shared/components/Pagination/Pagination.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import {  useShortcutActions } from "../../shared/utilities/functions/useShortcutAction.ts";
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {EntityState, TabName} from "../../core/utilities/enums/core.enum.ts";
import {tabLabelMapCustomer, tabsCustomer} from "../../core/utilities/constants/Tabs-constants.tsx";
import { AddCircular } from "../../shared/utilities/assets/shared.assets.ts";

export const CustomerDashboard = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read defaults from URL (on initial load / back navigation)
  const defaultTab = searchParams.get("mainTab") || "Dashboard";
  const defaultPage = parseInt(searchParams.get("page") || "1", 10);
  const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10);
 const [customerData, setCustomerData] = useState<CustomerData[]>([]);
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [customerCurrentPage, setCustomerCurrentPage] = useState(defaultPage);
  const [customerRowsPerPage, setCustomerRowsPerPage] = useState(defaultPageSize);
  const [apiPagination, setApiPagination] = useState<PaginationModel | null>(null);

  const customerTotalPages = apiPagination?.totalPage || 1;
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
    setCustomerCurrentPage(urlPage);
    setCustomerRowsPerPage(urlPageSize);
  }, [searchParams]);

    // --- 🔹 Dynamic Breadcrumb Sync ---
    useEffect(() => {
        const baseCrumbs = [
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.CUSTOMER_DASHBOARD], link: ROUTES.CUSTOMER_DASHBOARD },
        ];

        const customLabel = tabLabelMapCustomer[activeTab];

        if (activeTab && activeTab !== TabName.DASHBOARD) {
            setBreadcrumbs([
                ...baseCrumbs,
                {
                    label: customLabel || activeTab,
                    link: `${ROUTES.CUSTOMER_DASHBOARD}?mainTab=${activeTab}`,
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
      console.warn("new params", newParams)
      return newParams;
    });
  };

  const handleTabChange = (label: string) => {
    setActiveTab(label);
    setCustomerCurrentPage(1);

    syncParamsToUrl({ mainTab: label, page: "1" });
  };

  const handleCustomerPageChange = (page: number) => {
    setCustomerCurrentPage(page);
    syncParamsToUrl({ page: String(page) });
  };

  const handleCustomerRowsChange = (rows: number) => {
    setCustomerRowsPerPage(rows);
    setCustomerCurrentPage(1);
    syncParamsToUrl({ pageSize: String(rows), page: "1" });
  };

  const addNewCustomerHandler = ()=> {
      navigate(`${ROUTES.CUSTOMER_FORM}?mainTab=${activeTab}`);
    localStorage.removeItem("draftId");
  }

  useShortcutActions({
    'n': addNewCustomerHandler
  })


  return (
    <main className="dashboard-wrapper">
      <div className="dashboard-header">
        <Tabs
          tabs={tabsCustomer}
          paramKey="mainTab"
          onTabChange={handleTabChange}
        />
        {CheckRolesAccessForLoggedInUser([
          CUSTOMER_DRAFT_ADD_ROLE,
          ORG_ADMIN_ROLE,
        ]) && (
          <Button
            onClick={addNewCustomerHandler}
            title="Alt+V then N"
          >
            Add New Customer <img src={AddCircular} height={28} />
          </Button>
        )}
      </div>

      {activeTab === "Dashboard" ? (
        <div className="dashboard-main-wrapper">
          <MetricsGrid />
          <DashboardWidgets resourceTypes={[EntityState.CUSTOMER_DRAFT, EntityState.CUSTOMER_APPROVED]} />
          <div className="customer-dashboard-list-wrapper">
            <CustomerList
            setCustomerData={setCustomerData}
            customerData={customerData}
              currentPage={customerCurrentPage}
              rowsPerPage={customerRowsPerPage}
              onPaginationChange={setApiPagination}
            />
            <Pagination
              currentPage={customerCurrentPage}
              totalPages={customerTotalPages}
              rowsPerPage={customerRowsPerPage}
              onPageChange={handleCustomerPageChange}
              onRowsPerPageChange={handleCustomerRowsChange}
            />
          </div>
        </div>
      ) : (
        <div className="customer-dashboard-list-wrapper">
          <CustomerList
          customerData={customerData}
          setCustomerData={setCustomerData}
            currentPage={customerCurrentPage}
            rowsPerPage={customerRowsPerPage}
            onPaginationChange={setApiPagination}
          />
          <Pagination
            currentPage={customerCurrentPage}
            totalPages={customerTotalPages}
            rowsPerPage={customerRowsPerPage}
            onPageChange={handleCustomerPageChange}
            onRowsPerPageChange={handleCustomerRowsChange}
          />
        </div>
      )}
    </main>
  );
};
