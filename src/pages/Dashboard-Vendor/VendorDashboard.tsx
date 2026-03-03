import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Tabs from "../../shared/components/Tab/Tabs";
import MetricsGrid from "../Home/components/Dashboard/MetricGrid/MetricsGrid.tsx";
import DashboardWidgets from "../Home/components/Dashboard/DashboardWidget/DashboardWidgets.tsx";
import { Pagination as PaginationModel } from "./models/vendor.model.ts";
import {
  CheckRolesAccessForLoggedInUser,
  ORG_ADMIN_ROLE,
  VENDOR_DRAFT_ADD_ROLE,
} from "../../core/components/routes/RoleConstants.ts";
import Button from "../../shared/components/Buttons/Button.tsx";
import "./VendorDashboard.css";
import Pagination from "../../shared/components/Pagination/Pagination.tsx";
import VendorList from "./Components/VendorList/VendorList.tsx";
import {CommonFlag, EntityState, TabName} from "../../core/utilities/enums/core.enum.ts";
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {tabLabelMapVendor, tabsVendor} from "../../core/utilities/constants/Tabs-constants.tsx";
import { AddCircular } from "../../shared/utilities/assets/shared.assets.ts";

export const VendorDashboard = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  // --- Helpers to read params ---
  const defaultTab = searchParams.get("mainTab") || CommonFlag.DASHBOARD;
  const defaultPage = parseInt(searchParams.get("page") || "1", 10);
  const defaultPageSize = parseInt(searchParams.get("pageSize") || "25", 10);

  const [activeTab, setActiveTab] = useState(defaultTab);
  // Customer List tab pagination
  const [vendorCurrentPage, setVendorCurrentPage] = useState(defaultPage);
  const [vendorRowsPerPage, setVendorRowsPerPage] = useState(defaultPageSize);
  const [apiPagination, setApiPagination] = useState<PaginationModel | null>(
    null
  );

  // Use API pagination data if available, otherwise fallback to default
  const vendorTotalPages = apiPagination?.totalPage || 1;
  const { setBreadcrumbs } = useBreadcrumb();


  // --- 🔹 Dynamic Breadcrumb Sync ---
  useEffect(() => {
    const baseCrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      { label: ROUTE_LABELS[ROUTES.VENDOR_DASHBOARD], link: ROUTES.VENDOR_DASHBOARD },
    ];

    const customLabel = tabLabelMapVendor[activeTab];

    if (activeTab && activeTab !== TabName.DASHBOARD) {
      setBreadcrumbs([
        ...baseCrumbs,
        {
          label: customLabel || activeTab,
          link: `${ROUTES.VENDOR_DASHBOARD}?mainTab=${activeTab}`,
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
    setVendorCurrentPage(urlPage);
    setVendorRowsPerPage(urlPageSize);
  }, [searchParams]);

  const syncParamsToUrl = (updates: Record<string, string>) => {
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
    setVendorCurrentPage(1);
    syncParamsToUrl({ mainTab: label, page: "1" });
  };

  const handleVendorPageChange = (page: number) => {
    setVendorCurrentPage(page);
    syncParamsToUrl({ page: String(page) });
  };

  const handleVendorRowsChange = (rows: number) => {
    setVendorRowsPerPage(rows);
    setVendorCurrentPage(1);
    syncParamsToUrl({ pageSize: String(rows), page: "1" });
  };

  const addNewVendorHandler = () => {
    navigate(`${ROUTES.VENDOR_FORM}?mainTab=${activeTab}`);
    localStorage.removeItem("draftId");
  };

  return (
    <main className="dashboard-wrapper">
      <div className="dashboard-header">
        <Tabs
          tabs={tabsVendor}
          paramKey="mainTab"
          onTabChange={handleTabChange}
        />
        {CheckRolesAccessForLoggedInUser([
          VENDOR_DRAFT_ADD_ROLE,
          ORG_ADMIN_ROLE,
        ]) && <Button onClick={addNewVendorHandler}>Add New Vendor <img src={AddCircular} height={28} /></Button>}
      </div>

      {activeTab === CommonFlag.DASHBOARD ? (
        <div className="dashboard-main-wrapper">
          <MetricsGrid />
          <DashboardWidgets resourceTypes={[EntityState.VENDOR_DRAFT, EntityState.VENDOR_APPROVED]}/>
          <div className="customer-dashboard-list-wrapper">
            <VendorList
              currentPage={vendorCurrentPage}
              rowsPerPage={vendorRowsPerPage}
              onPaginationChange={setApiPagination}
            />

            <Pagination
              currentPage={vendorCurrentPage}
              totalPages={vendorTotalPages}
              rowsPerPage={vendorRowsPerPage}
              onPageChange={handleVendorPageChange}
              onRowsPerPageChange={handleVendorRowsChange}
            />
          </div>
        </div>
      ) : (
        <div className="customer-dashboard-list-wrapper">
          <VendorList
            currentPage={vendorCurrentPage}
            rowsPerPage={vendorRowsPerPage}
            onPaginationChange={setApiPagination}
          />

          <Pagination
            currentPage={vendorCurrentPage}
            totalPages={vendorTotalPages}
            rowsPerPage={vendorRowsPerPage}
            onPageChange={handleVendorPageChange}
            onRowsPerPageChange={handleVendorRowsChange}
          />
        </div>
      )}
    </main>
  );
};
