import ReactApexChart from "react-apexcharts"
import "./Chart.css"
import { InfoCircle } from "../../utilities/assets/shared.assets"
const LeadsChart = () => {
  const leadTypes = [
    { id: 1, name: "Added Leads", color: "#c157e3" },
    { id: 2, name: "Leads Lost", color: "#5b8def" },
    { id: 3, name: "Leads Converted", color: "#4cd5c0" },
  ]

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"]

  const chartOptions: ApexCharts.ApexOptions = {
    chart: {
      type: "bar",
      height: 250,
      stacked: false,
      toolbar: {
        show: false,
      },
      background: "transparent",
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "40%",
        borderRadius: 2,
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 0,
      colors: ["transparent"],
    },
    xaxis: {
      categories: months,
      labels: {
        style: {
          fontSize: "12px",
          colors: "#666",
        },
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
    },
    yaxis: {
      labels: {
        style: {
          fontSize: "12px",
          colors: "#666",
        },
      },
    },
    fill: {
      opacity: 1,
    },
    tooltip: {
      y: {
        formatter: (val) => val + " leads",
      },
    },
    legend: {
      show: false,
    },
    grid: {
      borderColor: "#f1f1f1",
      strokeDashArray: 4,
      yaxis: {
        lines: {
          show: true,
        },
      },
      xaxis: {
        lines: {
          show: false,
        },
      },
    },
    colors: leadTypes.map((type) => type.color),
  }

  const chartSeries = [
    {
      name: "Added Leads",
      data: [44, 55, 57, 56, 61, 58, 63, 60],
    },
    {
      name: "Leads Lost",
      data: [35, 41, 36, 26, 45, 48, 52, 53],
    },
    {
      name: "Leads Converted",
      data: [25, 32, 26, 41, 22, 37, 43, 38],
    },
  ]

  return (
<div className="leads-container">
      <div className="chart-info">
          <h2>Added v/s Lost v/s Converted Leads</h2>
 
            <img src={InfoCircle} alt="info" width={24} height={24} />
  
      </div>
        <div className="chart-wrapper">
          <ReactApexChart options={chartOptions} series={chartSeries} type="bar" height={300} width={527} />
        </div>
        <div className="chart-legend">
          {leadTypes.map((type) => (
            <div key={type.id} className="legend-item">
              <span className="legend-color" style={{ backgroundColor: type.color }}></span>
              <span className="legend-label">{type.name}</span>
            </div>
          ))}
        </div>
    </div>
  )
}

export default LeadsChart

