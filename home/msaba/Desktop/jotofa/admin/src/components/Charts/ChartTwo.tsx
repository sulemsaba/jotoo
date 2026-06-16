import { useState } from 'react';
import ReactApexChart from 'react-apexcharts';

const ChartTwo = () => {
  const [state] = useState({
    series: [
      {
        name: 'Active Jobs',
        data: [8, 12, 10, 15, 18, 14, 20, 22, 17, 13, 11, 16],
      },
      {
        name: 'New Applications',
        data: [5, 8, 7, 11, 14, 10, 13, 16, 12, 9, 7, 11],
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
        type: 'bar' as const,
        toolbar: {
          show: false,
        },
      },
      stroke: {
        show: true,
        width: 2,
        colors: ['transparent'],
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
      yaxis: {
        title: {
          text: undefined as string | undefined,
        },
      },
      fill: {
        opacity: 1,
      },
      tooltip: {
        y: {
          formatter: (val: number) => `${val}`,
        },
      },
    },
  });

  return (
    <div className="col-span-12 rounded-sm border border-stroke bg-white px-5 pt-7.5 pb-5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5 xl:col-span-4">
      <div className="mb-4 justify-between gap-4 sm:flex">
        <div>
          <h4 className="text-xl font-semibold text-black dark:text-white">
            Jobs & Applications
          </h4>
        </div>
      </div>

      <div>
        <div id="chartTwo" className="-ml-5 -mb-5">
          <ReactApexChart
            options={state.options}
            series={state.series}
            type="bar"
            height={350}
          />
        </div>
      </div>
    </div>
  );
};

export default ChartTwo;
