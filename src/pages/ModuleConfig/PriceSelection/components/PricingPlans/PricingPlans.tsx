
import './PricingPlans.css';

interface PricingComponentProps {
  features: BillingDetail[];
  title?: string;
  selectedCycle: 'monthly' | 'quarterly' | 'yearly';
  setSelectedCycle: (cycle: 'monthly' | 'quarterly' | 'yearly') => void;
}

interface BillingDetail {
  subscriptionType: 'monthly' | 'quarterly' | 'yearly';
  totalPrice: number;
  gst: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalSubCost: number;
  otherCharges: number;
  perAdditionalBranch: number;
  costPerUser: number;
  totalAdditionalBranchCharge: number;
  features: { feature: string; value: string }[];
}

const PricingPlans = ({ features, title = "Unlock Modules & Features", selectedCycle, setSelectedCycle }: PricingComponentProps) => {
  // Unified list of features from the features array
  const allFeatures = Array.from(
    new Set(
      features.flatMap(detail => detail.features.map(f => f.feature))
    )
  );

  // All BillingDetail properties except subscriptionType and features
  const additionalProperties = [
    { key: 'totalPrice', label: 'Total Price' },
    { key: 'gst', label: 'GST (%)' },
    { key: 'cgst', label: 'CGST' },
    { key: 'sgst', label: 'SGST' },
    { key: 'igst', label: 'IGST' },
    { key: 'totalSubCost', label: 'Subscription Cost' },
    { key: 'otherCharges', label: 'Other Charges' },
    { key: 'perAdditionalBranch', label: 'Per Additional Branch' },
    { key: 'costPerUser', label: 'Cost Per User' },
    { key: 'totalAdditionalBranchCharge', label: 'Total Additional Branch Charge' },
  ];

  // Combine features and additional properties for the table
  const allRows = [
    ...allFeatures.map(feature => ({ type: 'feature', key: feature, label: feature })),
    ...additionalProperties.map(prop => ({ type: 'property', key: prop.key, label: prop.label })),
  ];

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

  const getFeatureValue = (featureName: string, cycle: 'monthly' | 'quarterly' | 'yearly') => {
    const billingDetail = features.find(detail => detail.subscriptionType.toLowerCase() === cycle);
    if (!billingDetail) return '-';
    const feature = billingDetail.features.find(f => f.feature === featureName);
    return feature ? feature.value : '-';
  };

  const getPropertyValue = (key: string, cycle: 'monthly' | 'quarterly' | 'yearly') => {
    const billingDetail = features.find(detail => detail.subscriptionType.toLowerCase() === cycle);
    if (!billingDetail) return '-';
    const value = (billingDetail as any)[key];
    // Explicitly handle 0 values and ensure they are displayed
    if (value === 0) return '0';
    if (typeof value === 'number') {
      // Format as currency for monetary fields, except for gst, cgst, sgst, igst
      if (!['gst', 'cgst', 'sgst', 'igst'].includes(key)) {
        return formatCurrency(value);
      }
      return value.toString();
    }
    return value?.toString() || '-';
  };

  return (
    <div className="pricing-container">
      <div className="pricing-table">
        {/* Features Column */}
        <div className="pricing-features-column">
          <div className="feature-row header-cell">
            <span className="feature-name header-cell">{title}</span>
          </div>
          {allRows.map((row, index) => (
            <div key={index} className="feature-row">
              <span className="feature-name">{row.label}</span>
            </div>
          ))}
        </div>

        {/* Monthly Column */}
        <div
          className={`pricing-column ${selectedCycle.toLowerCase() === 'monthly' ? 'selected' : ''}`}
          onClick={() => setSelectedCycle('monthly')}
        >
          <div className="pricing-header">
            <div className="plan-title">Monthly Plan</div>
            <div className="plan-price">
              {formatCurrency(
                features.find(detail => detail.subscriptionType.toLowerCase() === 'monthly')?.totalPrice || 0
              )}
            </div>
            <div className="plan-subtext">Includes GST</div>
          </div>
          {allRows.map((row, index) => (
            <div key={index} className="feature-row">
              <span className="feature-value">
                {row.type === 'feature' ? getFeatureValue(row.key, 'monthly') : getPropertyValue(row.key, 'monthly')}
              </span>
            </div>
          ))}
        </div>

        {/* Quarterly Column */}
        <div
          className={`pricing-column ${selectedCycle.toLowerCase() === 'quarterly' ? 'selected' : ''}`}
          onClick={() => setSelectedCycle('quarterly')}
        >
          <div className="pricing-header">
            <div className="plan-title">Quarterly Plan</div>
            <div className="plan-price">
              {formatCurrency(
                features.find(detail => detail.subscriptionType.toLowerCase() === 'quarterly')?.totalPrice || 0
              )}
            </div>
            <div className="plan-subtext">Includes GST</div>
          </div>
          {allRows.map((row, index) => (
            <div key={index} className="feature-row">
              <span className="feature-value">
                {row.type === 'feature' ? getFeatureValue(row.key, 'quarterly') : getPropertyValue(row.key, 'quarterly')}
              </span>
            </div>
          ))}
        </div>

        {/* Yearly Column */}
        <div
          className={`pricing-column ${selectedCycle.toLowerCase() === 'yearly' ? 'selected' : ''}`}
          onClick={() => setSelectedCycle('yearly')}
        >
          <div className="pricing-header">
            <div className="plan-title">Yearly Plan</div>
            <div className="plan-price">
              {formatCurrency(
                features.find(detail => detail.subscriptionType.toLowerCase() === 'yearly')?.totalPrice || 0
              )}
            </div>
            <div className="plan-subtext">Includes GST</div>
          </div>
          {allRows.map((row, index) => (
            <div key={index} className="feature-row">
              <span className="feature-value">
                {row.type === 'feature' ? getFeatureValue(row.key, 'yearly') : getPropertyValue(row.key, 'yearly')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PricingPlans;