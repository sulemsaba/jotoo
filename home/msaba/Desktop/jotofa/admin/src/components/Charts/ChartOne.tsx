import { useState } from 'react';
import ReactApexChart from 'react-apexcharts';

const ChartOne = () => {
  const [state] = useState({
    series: [
      {
        name: 'Applications',
        data: [12, 18, 15, 22, 28, 20, 25, 30, 24, 18, 14, 19],
      },
    ],
    options: {
      legend: {
        show: false,
        position: 'top' as const,
        horizontalAlign: 'left' as const,
      },
      colors: ['#002040', '#c8a45c'],
      chart: {
        fontFamily: 'Inter, sans-serif',
        height: 335,
        type: 'area' as const,
        toolbar: {
          show: false,
        },
      },
      stroke: {
        curve: 'smooth' as const,
        width: 2,
           },
      grid: {
        borderColor: '#e2e8f0',
        strokeDashArray: 3,
        xaxis: {
          lines: {
            show: false,
          },
        },
      },
      dataLabels: {
        enabled: false,
      },
      xaxis: {
        type: 'category' as const,
        categories: [
          'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
          'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
        ],
        axisBorder: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
      },
      fill: {
        gradient: {
          enabled: true,
          opacityFrom: 0.55,
          opacityTo: 0,
        },
      },
      tooltip: {
        x: {
          format: 'dd MMM yyyy',
        },
      },
    },
  });

  return (
    <div className="col-span-12 rounded-sm border border-stroke bg-white px-5 pt-7.5 pb-5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5 xl:col-span-8">
      <div className="flex flex-wrap items-start justify-between gap-3 sm:flex-nowrap">
        <div className="flex w-full flex-wrap gap-3 sm:gap-5">
          <div className="flex min-w-47.5">
            <span className="mt-1 mr-2 flex h-4 w-full max-w-4 items-center justify-center rounded-full border border-jotofa-navy">
              <span className="block h-2.5 w-full max-w-2.5 rounded-full bg-jotofa-navy"></span>
            </span>
            <div className="w-full">
              <p className="font-semibold text-jotofa-navy dark:text-white">
                Total Applications
              </p>
              <p className="text-sm font-medium text-body dark:text-bodydark">
                01.01.2025 - 31.12.2025
              </p>
            </div>
          </div>
        </div>
      </div>

      <div id="chartOne" className="-ml-5">
        <ReactApexChart
          options={state.options}
          series={state.series}
          type="area"
          height={350}
        />
      </div>
    </div>
  );
};

export default ChartOne;
