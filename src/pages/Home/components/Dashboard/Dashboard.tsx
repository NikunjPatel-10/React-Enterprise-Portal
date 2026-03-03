import { useState, useEffect } from "react";
import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import "./Dashboard.css";
import Tabs from "../../../../shared/components/Tab/Tabs";
import MetricsGrid from "./MetricGrid/MetricsGrid";
import DashboardWidgets from "./DashboardWidget/DashboardWidgets";
import InsightsTable from "./InsightsTable/InsightsTable";
import CustomerList from "../CustomerList/CustomerList";
import Pagination from "../../../../shared/components/Pagination/Pagination";
import TrialAlert from "./TrialAlert/TrialAlert";
import { ROUTE_LABELS } from "../../../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {useBreadcrumb} from "../../../../store/breadcrumbContext.tsx";
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";

export const Dashboard = () => {
    const  [searchParams] = useSearchParams();

    const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const totalRecords = 123;
  const totalPages = Math.ceil(totalRecords / rowsPerPage);

  const location = useLocation();
  const navigate = useNavigate();
 const trialStatus = localStorage.getItem('trialStatus')

  const getTabFromUrl = () => {
    const params = new URLSearchParams(location.search);
    return params.get("mainTab") || "Dashboard";
  };

  const [activeTab, setActiveTab] = useState(getTabFromUrl());

    const { setBreadcrumbs } = useBreadcrumb();
    const tab = searchParams.get("mainTab");

    useEffect(() => {
            setBreadcrumbs([
                { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME,active:true },
            ]);
    }, [tab, setBreadcrumbs]);


  // Update state when URL changes (back/forward browser nav)
  useEffect(() => {
    setActiveTab(getTabFromUrl());
  }, [location.search]);

  const handleTabChange = (label: string) => {
    // Update URL param
    const params = new URLSearchParams(location.search);
    params.set("mainTab", label);
    navigate({ search: params.toString() });

    // Update state immediately for responsiveness
    setActiveTab(label);
  };

  /**
   * for saving schema
   */


  return (
    <main className="dashboard-wrapper">
      {/* <Breadcrumb
        items={[
          { label: "Entry Setup", link: "/entrySetup" },
          { label: "Customer", link: "/entrySetup/customer", active: true },
        ]}
      /> */}
     {trialStatus === 'TRIAL_IN_PROGRESS' && <TrialAlert />} 
      <div className="dashboard-header">
        <Tabs
          tabs={[{ label: "Dashboard" }]}
          paramKey="mainTab"
          onTabChange={handleTabChange}
        />
      </div>

      {activeTab === "Dashboard" ? (
        <div className="dashboard-main-wrapper">
          <MetricsGrid />
          <DashboardWidgets resourceTypes={[]} />
          <InsightsTable />

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            rowsPerPage={rowsPerPage}
            onPageChange={setCurrentPage}
            onRowsPerPageChange={setRowsPerPage}
          />
        </div>
      ) : (
        <div className="customer-list">
          <CustomerList />

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            rowsPerPage={rowsPerPage}
            onPageChange={setCurrentPage}
            onRowsPerPageChange={setRowsPerPage}
          />
        </div>
      )}
    </main>
  );
};