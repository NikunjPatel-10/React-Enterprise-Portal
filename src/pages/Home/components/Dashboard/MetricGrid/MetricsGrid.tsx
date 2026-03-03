
import './MetricsGrid.css';
import MetricCard from '../../../../../shared/components/MetricCard/MetricCard';
import { Chart, Customer, File, Group } from '../../../../../shared/utilities/assets/shared.assets';


const metricData = [
  {
    icon: <img src={Group} alt="Customers" />,

    label: 'Active Customers',
    value: '20k',
    comparison: { value: '+5.2%', positive: true }
  },
  {
    icon: <img src={Customer} alt="Revenue" />,

    label: 'Total Customer',
    value: '20k',
    comparison: { value: '+2.1%', positive: true }
  },
  {
    icon: <img src={File} alt="Growth" />,

    label: 'Total lead',
    value: '20k',
    comparison: { value: '+1.4%', positive: true }
  },
  {
    icon: <img src={Chart} alt="Orders" />,
    label: 'Customer Retention Rate',
    value: '20k',
    comparison: { value: '+0.9%', positive: true }
  }
];

const MetricsGrid = () => {
  return (
    <div className='metrics-wrapper'>

  
    <div className='metrics-grid'>
    
      {metricData.map((metric, index) => (
          <>
        <MetricCard
          key={index}
          icon={metric.icon}
    
          label={metric.label}
          value={metric.value}
          comparison={metric.comparison}
        />
        {
          index !== metricData.length - 1 &&
          
          <span className='metric-divider'></span>}
        </>
      ))}
    </div>
    </div>
  );
};

export default MetricsGrid;
