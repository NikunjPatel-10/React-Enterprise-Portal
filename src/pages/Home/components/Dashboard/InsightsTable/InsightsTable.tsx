import  { useEffect } from "react";
import "./InsightsTable.css";
import Tabs from "../../../../../shared/components/Tab/Tabs";
import { dashboardData } from "../../../../../shared/utilities/assets/shared.assets";
import { useNavigate, useSearchParams } from "react-router-dom";
import DashboardTable from "../../../../../shared/components/Table/components/Dashboard/DashboardTable";

const InsightsTable = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("insightsTab") || "Top Customers";

  // Update URL when tab changes
  const handleTabChange = (tabLabel) => {
    setSearchParams({ insightsTab: tabLabel });
  };

  // Ensure valid tab is set on initial load
  useEffect(() => {
    const validTabs = ["Top Customers", "Top Negative balance", "Recently Added"];
    if (!validTabs.includes(activeTab)) {
      setSearchParams({ insightsTab: "Top Customers" });
    }
  }, [activeTab, setSearchParams]);

  return (
    <div className="insights-wrapper">
      <div className="insights-table">
        <Tabs
          tabs={[
            { label: "Top Resource Enrichments" },
            { label: "Top Negative balance" },
            { label: "Recently Added" },
          ]}
          paramKey="insightsTab"

          onTabChange={handleTabChange}
        />

        <DashboardTable data={dashboardData}  onRowClick={() => {
          navigate("/branch-detail");
        }}/>
      </div>
    </div>
  );
};

export default InsightsTable;