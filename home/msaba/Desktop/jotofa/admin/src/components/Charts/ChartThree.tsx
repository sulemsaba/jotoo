import { useState } from 'react';
import ReactApexChart from 'react-apexcharts';

const ChartThree = () => {
  const [state] = useState({
    series: [35, 25, 20, 12, 8],
    options: {
      chart: {
        fontFamily: 'Inter, sans-serif',
        type: 'donut' as const,
      },
      colors: ['#002040', '#c8a45c', '#1f428e', '#507ebf', '#97b3d9'],
      labels: ['Pending', 'Reviewing', 'Shortlisted', 'Rejected', 'Hired'],
      legend: {
        show: false,
        position: 'bottom' as const,
      },
      plotOptions: {
        pie: {
          donut: {
            size: '65%',
            background: 'transparent',
          },
        },
      },
      dataLabels: {
        enabled: false,
      },
      responsive: [
        {
          breakpoint: 2600,
          options: {
            chart: {
              width: 380,
            },
          },
        },
        {
          breakpoint: 640,
          options: {
            chart: {
              width: 200,
            },
          },
        },
      ],
    },
  });

  return (
    <div className="col-span-12 rounded-sm border border-stroke bg-white px-5 pt-7.5 pb-5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5 xl:col-span-4">
      <div className="mb-3 justify-between gap-4 sm:flex">
        <div>
          <h4 className="text-xl font-semibold text-black dark:text-white">
            Application Status
          </h4>
        </div>
      </div>

      <div className="mb-2">
        <div id="chartThree" className="mx-auto flex justify-center">
          <ReactApexChart
            options={state.options}
            series={state.series}
            type="donut"
            height={350}
          />
        </div>
      </div>

      <div className="-mx-8 flex flex-wrap items-center justify-center gap-y-3">
        {state.options.labels.map((label, i) => (
          <div key={i} className="w-full px-8 sm:w-1/2">
            <div className="flex w-full items-center">
              <span
                className="mr-2 block h-3 w-full max-w-3 rounded-full"
                style={{ backgroundColor: state.options.colors[i] }}
              ></span>
              <p className="flex w-full justify-between text-sm font-medium text-black dark:text-white">
                <span>{label}</span>
                <span>{state.series[i]}%</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChartThree;
