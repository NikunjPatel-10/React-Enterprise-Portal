
import "./Chart.css"
import CustomerChart from './CustomerChart'
import LeadsChart from './LeadsChart'

const Charts = () => {
  return (
    <div className='charts-grid'>

        <CustomerChart/>
        <span className='chart-divider'></span>
        <LeadsChart/>
    </div>
  )
}

export default Charts