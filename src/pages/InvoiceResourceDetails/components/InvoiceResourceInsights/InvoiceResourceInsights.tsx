import React from "react";
import "./InvoiceResourceInsights.css";

const InvoiceResourceInsights = () => {
  return (
    <div className="invoice-details-wrapper">
      <div className="invoice-details-row">

        {/* Invoice Number */}
        <div className="invoice-detail-block">
          <div className="invoice-detail-label">Invoice Number</div>
          <div className="invoice-detail-value">#INV-2024-0012</div>
        </div>

        <div className="vertical-divider" />

        {/* Invoice Date */}
        <div className="invoice-detail-block">
          <div className="invoice-detail-label">Invoice Date</div>
          <div className="invoice-detail-value">12 Nov 2025</div>
        </div>

        <div className="vertical-divider" />

        {/* Amount */}
        <div className="invoice-detail-block">
          <div className="invoice-detail-label">Amount</div>
          <div className="invoice-detail-value">₹ 32,450</div>
        </div>

      </div>
    </div>
  );
};

export default InvoiceResourceInsights;
