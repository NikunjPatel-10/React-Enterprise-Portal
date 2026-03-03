import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Tabs from "../../shared/components/Tab/Tabs";
import MetricsGrid from "../Home/components/Dashboard/MetricGrid/MetricsGrid.tsx";
import DashboardWidgets from "../Home/components/Dashboard/DashboardWidget/DashboardWidgets.tsx";
import {
  CheckRolesAccessForLoggedInUser,
  CUSTOMER_DRAFT_ADD_ROLE,
  ORG_ADMIN_ROLE,
} from "../../core/components/routes/RoleConstants.ts";
import Button from "../../shared/components/Buttons/Button.tsx";
import "./ProductDashboard.css";
import Pagination from "../../shared/components/Pagination/Pagination.tsx";
import ProductList from "./components/ProductList/ProductList.tsx";
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import { tabLabelMapProduct, tabsProduct } from "../../core/utilities/constants/Tabs-constants.tsx";
import {  EntityState, TabName } from "../../core/utilities/enums/core.enum.ts";
import { AddCircular } from "../../shared/utilities/assets/shared.assets.ts";
export const ProductDashboard = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read defaults from URL (on initial load / back navigation)
  const defaultTab = searchParams.get("mainTab") || "Dashboard";
  const defaultPage = parseInt(searchParams.get("page") || "1", 10);
  const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10);

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [customerCurrentPage, setProductCurrentPage] = useState(defaultPage);
  const [customerRowsPerPage, setProductRowsPerPage] = useState(defaultPageSize);
  const [apiPagination, setApiPagination] = useState<any>(null);
  const customerTotalPages = apiPagination?.totalPage || 1;

  const { setBreadcrumbs } = useBreadcrumb(); // Add breadcrumb hook
  // --- 🔹 Dynamic Breadcrumb Sync ---
  useEffect(() => {
    const baseCrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      { label: ROUTE_LABELS[ROUTES.PRODUCT_DASHBOARD], link: ROUTES.PRODUCT_DASHBOARD },
    ];

    const customLabel = tabLabelMapProduct[activeTab];

    if (activeTab && activeTab !== TabName.DASHBOARD) {
      setBreadcrumbs([
        ...baseCrumbs,
        {
          label: customLabel || activeTab,
          link: `${ROUTES.PRODUCT_DASHBOARD}?mainTab=${activeTab}`,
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
    setProductCurrentPage(urlPage);
    setProductRowsPerPage(urlPageSize);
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
    setProductCurrentPage(1);
    syncParamsToUrl({ mainTab: label, page: "1" });
  };

  const handleProductPageChange = (page: number) => {
    setProductCurrentPage(page);
    syncParamsToUrl({ page: String(page) });
  };

  const handleProductRowsChange = (rows: number) => {
    setProductRowsPerPage(rows);
    setProductCurrentPage(1);
    syncParamsToUrl({ pageSize: String(rows), page: "1" });
  };

  return (
    <main className="dashboard-wrapper">
      <div className="dashboard-header">
        <Tabs
          tabs={tabsProduct}
          paramKey="mainTab"
          onTabChange={handleTabChange}
        />
        {CheckRolesAccessForLoggedInUser([
          CUSTOMER_DRAFT_ADD_ROLE,
          ORG_ADMIN_ROLE,
        ]) && (
            <Button
              onClick={() => {
                navigate(`${ROUTES.PRODUCT_FORM}?mainTab=${activeTab}`);
                localStorage.removeItem("draftId");
              }}
            >
              Add New Product<img src={AddCircular} height={28} />
            </Button>
          )}
      </div>

      {activeTab === "Dashboard" ? (
        <div className="dashboard-main-wrapper">
          <MetricsGrid />
          <DashboardWidgets resourceTypes={[EntityState.PRODUCT_DRAFT, EntityState.PRODUCT_APPROVED]} />
          <div className="customer-dashboard-list-wrapper">
            <ProductList
              currentPage={customerCurrentPage}
              rowsPerPage={customerRowsPerPage}
              onPaginationChange={setApiPagination}
            />
            <Pagination
              currentPage={customerCurrentPage}
              totalPages={customerTotalPages}
              rowsPerPage={customerRowsPerPage}
              onPageChange={handleProductPageChange}
              onRowsPerPageChange={handleProductRowsChange}
            />
          </div>
        </div>
      ) : (
        <div className="customer-dashboard-list-wrapper">
          <ProductList
            currentPage={customerCurrentPage}
            rowsPerPage={customerRowsPerPage}
            onPaginationChange={setApiPagination}
          />
          <Pagination
            currentPage={customerCurrentPage}
            totalPages={customerTotalPages}
            rowsPerPage={customerRowsPerPage}
            onPageChange={handleProductPageChange}
            onRowsPerPageChange={handleProductRowsChange}
          />
        </div>
      )}
    </main>
  );
};