import React from 'react';
import './BillingSummary.css';
import Button from '../../../../shared/components/Buttons/Button';



export interface BillingSummaryData {
  subscriptionType: string;
  billingDate: string;
  paymentMethod: string;
  status: string;
  savedAmount: string;
}

interface BillingSummaryProps {
  data: BillingSummaryData;
}

const BillingSummary: React.FC<BillingSummaryProps> = ({ data }) => {
  return (
    <div className="billing-summary-wrapper">
      <div className="billing-summary-header">
        <div className="billing-summary-title">Billing Summary</div>
        <span className="billing-summary-status">{data.status}</span>
        
        <Button className="billing-summary-renew" onClick = {() => window.location.href = "/payment"}>
          Renew <span>→</span>
        </Button>
      </div>

      <div className="billing-summary-grid">
        <div className="billing-summary-item">
          <div className="billing-summary-label">Subscription</div>
          <div className="billing-summary-value">{data.subscriptionType}</div>
        </div>
        <div className="billing-summary-divider" />
        <div className="billing-summary-item">
          <div className="billing-summary-label">Billing Date</div>
          <div className="billing-summary-value">{data.billingDate}</div>
        </div>
        <div className="billing-summary-divider" />
        <div className="billing-summary-item">
          <div className="billing-summary-label">Payment Method</div>
          <div className="billing-summary-value">{data.paymentMethod}</div>
        </div>

      </div>

      <div className="billing-summary-note">
        <strong>{data.savedAmount} {" "} </strong>  has been saved to your account after removing a module from your plan. It can be used for your next payment.
      </div>
    </div>
  );
};

export default BillingSummary;
