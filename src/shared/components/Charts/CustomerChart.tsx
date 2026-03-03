import ReactApexChart from "react-apexcharts"
import "./Chart.css"
import { InfoCircle } from "../../utilities/assets/shared.assets"
const CustomerChart = () => {
  const regions = [
    { id: 1, name: "Mumbai", color: "#5b8def" },
    { id: 2, name: "Mumbai", color: "#c157e3" },
    { id: 3, name: "Mumbai", color: "#4cd5c0" },
    { id: 4, name: "Mumbai", color: "#57c2c9" },
  ]

  const chartOptions: ApexCharts.ApexOptions = {
    chart: {
      type: "donut",
    
    },
    colors: regions.map((region) => region.color),
    labels: regions.map((region) => region.name),
    dataLabels: {
      enabled: false,
    },
    plotOptions: {
      pie: {
        donut: {
          size: "70%",
        },
      },
    },
    legend: {
      show: false,
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 200,
          },
        },
      },
    ],
    stroke: {
      width: 0,
    },
  }

  const chartSeries = [25, 25, 25, 25]

  return (
    <div className="donut-container">
      <div className="chart-info">
          <h2>Customer</h2>
       
            <img src={InfoCircle} alt="info" width={24} height={24} />

      </div>
      {/* <div className="donut-chart-container"> */}
        <div className="chart-wrapper">
          <ReactApexChart options={chartOptions} series={chartSeries} type="donut" height={260} />
        </div>
        <div className="chart-legend">
          {regions.map((region) => (
            <div key={region.id} className="legend-item">
              <span className="legend-color" style={{ backgroundColor: region.color }}></span>
              <span className="legend-label">{region.name}</span>
            </div>
          ))}
        </div>
      {/* </div> */}
    </div>
  )
}

export default CustomerChart

