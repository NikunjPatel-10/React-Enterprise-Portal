import { ReactNode } from 'react'
import './MetricCard.css'
import { GreenArrow, RedArrow } from '../../utilities/assets/shared.assets'

interface Comparison {
  value: string
  positive: boolean
}

interface MetricCardProps {
  icon: ReactNode
  shadowColor?: string
  label: string
  value: string
  comparison?: Comparison
  isLast?: boolean
}

const MetricCard: React.FC<MetricCardProps> = ({
  icon,
  shadowColor,
  label,
  value,
  comparison,
  isLast = false,
}) => {
  return (
    <div className="metric-card">
      <div
        className="metric-icon"
        style={{
          '--icon-shadow-color': shadowColor && shadowColor,
        } as React.CSSProperties}
      >
        {icon}
      </div>

      <div className="metric-content">
        <div className="metric-header">
          <div className="metric-label">{label}</div>
          <div className="metric-value">{value}</div>
        </div>

        <div className="metric-comparison">
{comparison && (
  <>
    <span>Compared to Last Month</span>
    <div className={`percentage ${comparison.positive ? 'positive' : 'negative'}`}>
      <span className="percentage-value">{comparison.value}</span>
      {comparison.positive ? (
        <img
          className=""
          src={GreenArrow}
          alt="Arrow Up"
          width={24}
          height={24}
        />
      ) : (
        <img
          className=""
          src={RedArrow}
          alt="Arrow Down"
          width={20}
          height={20}
          style={{ transform: 'rotate(180deg)' }}
        />
      )}
    </div>
  </>
)}
        </div>
      </div>

      {!isLast && <div className="divider-metric"></div>}
    </div>
  )
}

export default MetricCard
