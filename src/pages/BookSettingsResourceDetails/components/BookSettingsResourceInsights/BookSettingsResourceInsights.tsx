import "./BookSettingsResourceInsights.css";
import { Wallet, Chart } from "../../../../shared/utilities/assets/shared.assets";

const BookSettingsResourceInsights = () => {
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
    </div>
  );
};

export default BookSettingsResourceInsights;
