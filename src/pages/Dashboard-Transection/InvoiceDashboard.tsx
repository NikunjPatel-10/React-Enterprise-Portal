import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Tabs from "../../shared/components/Tab/Tabs.tsx";
import MetricsGrid from "../Home/components/Dashboard/MetricGrid/MetricsGrid.tsx";
import DashboardWidgets from "../Home/components/Dashboard/DashboardWidget/DashboardWidgets.tsx";
import {
  CheckRolesAccessForLoggedInUser,
  CUSTOMER_DRAFT_ADD_ROLE,
  ORG_ADMIN_ROLE,
} from "../../core/components/routes/RoleConstants.ts";
import Button from "../../shared/components/Buttons/Button.tsx";
import "./InvoiceDashboard.css";
import Pagination from "../../shared/components/Pagination/Pagination.tsx";
import InvoiceList from "./components/InvoiceList/InvoiceList.tsx";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {ROUTES} from "../../core/utilities/constants/routes.tsx";
import {tabLabelMapInvoice, tabsInvoice} from "../../core/utilities/constants/Tabs-constants.tsx";
import {EntityState, TabName} from "../../core/utilities/enums/core.enum.ts";
import {AddCircular} from "../../shared/utilities/assets/shared.assets.ts";
export const InvoiceDashboard = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read defaults from URL (on initial load / back navigation)
  const defaultTab = searchParams.get("mainTab") || "Dashboard";
  const defaultPage = parseInt(searchParams.get("page") || "1", 10);
  const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10);

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [customerCurrentPage, setInvoiceCurrentPage] = useState(defaultPage);
  const [customerRowsPerPage, setInvoiceRowsPerPage] = useState(defaultPageSize);
  const [apiPagination, setApiPagination] = useState<any>(null);
  const customerTotalPages = apiPagination?.totalPage || 1;

  const { setBreadcrumbs } = useBreadcrumb(); // Add breadcrumb hook

  // --- 🔹 Dynamic Breadcrumb Sync ---
  useEffect(() => {
    const baseCrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      { label: ROUTE_LABELS[ROUTES.INVOICE_DASHBOARD], link: ROUTES.INVOICE_DASHBOARD },
    ];

    const customLabel = tabLabelMapInvoice[activeTab];

    if (activeTab && activeTab !== TabName.DASHBOARD) {
      setBreadcrumbs([
        ...baseCrumbs,
        {
          label: customLabel || activeTab,
          link: `${ROUTES.INVOICE_DASHBOARD}?mainTab=${activeTab}`,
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
    setInvoiceCurrentPage(urlPage);
    setInvoiceRowsPerPage(urlPageSize);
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
    setInvoiceCurrentPage(1);
    syncParamsToUrl({ mainTab: label, page: "1" });
  };

  const handleInvoicePageChange = (page: number) => {
    setInvoiceCurrentPage(page);
    syncParamsToUrl({ page: String(page) });
  };

  const handleInvoiceRowsChange = (rows: number) => {
    setInvoiceRowsPerPage(rows);
    setInvoiceCurrentPage(1);
    syncParamsToUrl({ pageSize: String(rows), page: "1" });
  };

  return (
    <main className="dashboard-wrapper">
      <div className="dashboard-header">
        <Tabs
          tabs={tabsInvoice}
          paramKey="mainTab"
          onTabChange={handleTabChange}
        />
        {CheckRolesAccessForLoggedInUser([
          CUSTOMER_DRAFT_ADD_ROLE,
          ORG_ADMIN_ROLE,
        ]) && (
          <Button
            onClick={() => {
              navigate(`${ROUTES.CREATE_INVOICE}?mainTab=${activeTab}`);
              localStorage.removeItem("draftId");
            }}
          >
            Add New Invoice<img src={AddCircular} height={28} />
          </Button>
        )}
      </div>

      {activeTab === "Dashboard" ? (
        <div className="dashboard-main-wrapper">
          <MetricsGrid />
                           <DashboardWidgets resourceTypes={[EntityState.TENENT_USER]}/>
          <div className="customer-dashboard-list-wrapper">
            <InvoiceList
              currentPage={customerCurrentPage}
              rowsPerPage={customerRowsPerPage}
              onPaginationChange={setApiPagination}
            />
            <Pagination
              currentPage={customerCurrentPage}
              totalPages={customerTotalPages}
              rowsPerPage={customerRowsPerPage}
              onPageChange={handleInvoicePageChange}
              onRowsPerPageChange={handleInvoiceRowsChange}
            />
          </div>
        </div>
      ) : (
          <div className="customer-dashboard-list-wrapper">
          <InvoiceList
            currentPage={customerCurrentPage}
            rowsPerPage={customerRowsPerPage}
            onPaginationChange={setApiPagination}
          />
          <Pagination
            currentPage={customerCurrentPage}
            totalPages={customerTotalPages}
            rowsPerPage={customerRowsPerPage}
            onPageChange={handleInvoicePageChange}
            onRowsPerPageChange={handleInvoiceRowsChange}
          />
        </div>
      )}
    </main>
  );
};