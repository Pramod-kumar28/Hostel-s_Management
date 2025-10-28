import React, { useEffect } from "react";
import ApexCharts from "apexcharts";

const IncomeChart = () => {
  useEffect(() => {
    const options = {
      chart: {
        type: "line",
        height: 350
      },
      series: [{
        name: "Income",
        data: [2.7, 2.2, 1.3, 2.5, 1, 2.5, 1.2, 1.2, 2.7, 1, 3.6, 2]
      }],
      xaxis: {
        categories: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
      }
    };

    const chart = new ApexCharts(document.querySelector("#incomeChart"), options);
    chart.render();

    return () => chart.destroy(); // cleanup on unmount
  }, []);

  return <div id="incomeChart"></div>;
};

export default IncomeChart;
