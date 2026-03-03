import React, { useState } from "react";
import "./ResourceEnrichmentInsights.css";
import { orders, Wallet, Chart } from "../../../../shared/utilities/assets/shared.assets";
import Table from "../../../../shared/components/Table/Table";
import Pagination from "../../../../shared/components/Pagination/Pagination";
import ResourceEnrichmentDetailListHeader from "../ResourceEnrichmentDetailListHeader/ResourceEnrichmentDetailListHeader";
import DashboardTable from "../../../../shared/components/Table/components/Dashboard/DashboardTable";

const ResourceEnrichmentInsights = () => {
   const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const totalRecords = 3;
    const totalPages = Math.ceil(totalRecords / rowsPerPage);
  return (
    <div className="customer-insights-wrapper">
      <div className="insights-metrics-custom">
        <div className="metric-block">
          <div className="metric-left">
            <img src={Wallet} alt="wallet" className="customer-insight-metric-icon" />
            <div className="metric-label">
              <div>Total</div>
              <div>Purchase Value</div>
            </div>
          </div>
          <div className="metric-value">20k</div>
        </div>
        <div className="vertical-divider" />
        <div className="metric-block">
          <div className="metric-left">
            <img src={Chart} alt="chart" className="customer-insight-metric-icon" />
            <div className="metric-label">
              <div>No. of</div>
              <div>Items Purchased</div>
            </div>
          </div>
          <div className="metric-value">43</div>
        </div>
      </div>

      {/*<div className="insights-table">*/}
        {/*<EmployeeResourceDetailListHeader/>*/}
    {/*    <Table data={orders} isCustomerTable={true}/>*/}
    {/*    <Pagination*/}
    {/*  currentPage={currentPage}*/}
    {/*  totalPages={totalPages}*/}
    {/*  rowsPerPage={rowsPerPage}*/}
    {/*  onPageChange={setCurrentPage}*/}
    {/*  onRowsPerPageChange={setRowsPerPage}*/}
    {/*/>*/}
    {/*  </div>*/}
    </div>
  );
};

export default ResourceEnrichmentInsights;
