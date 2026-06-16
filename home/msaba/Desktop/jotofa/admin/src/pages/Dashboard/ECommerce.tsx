import { useEffect, useState } from 'react';
import { CardDataStats } from '../../components/CardDataStats';
import ChartOne from '../../components/Charts/ChartOne';
import ChartTwo from '../../components/Charts/ChartTwo';
import ChartThree from '../../components/Charts/ChartThree';
import { dashboardApi, applicationsApi, jobsApi } from '../../api/client';
import type { DashboardStats, Application, Job } from '../../types';
import { Link } from 'react-router-dom';

export function ECommerce() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentApps, setRecentApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardApi.getStats().catch(() => null),
      applicationsApi.list().catch(() => [] as Application[]),
    ])
      .then(([statsData, apps]) => {
        setStats(statsData);
        setRecentApps((apps || []).slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-jotofa-navy border-t-transparent"></div>
      </div>
    );
  }

  const totalJobs = stats?.total_jobs ?? 0;
  const activeJobs = stats?.active_jobs ?? 0;
  const totalApps = stats?.total_applications ?? 0;
  const pendingApps = stats?.pending_applications ?? 0;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-4 2xl:gap-7.5">
        <CardDataStats title="Total Jobs" total={String(totalJobs)}>
          <svg className="fill-jotofa-navy dark:fill-white" width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M21.1063 18.0469L19.3875 3.23126C19.2157 1.71876 17.9438 0.584381 16.3969 0.584381H5.56878C4.05628 0.584381 2.78441 1.71876 2.57816 3.23126L0.859406 18.0469C0.756281 18.9063 1.03128 19.7313 1.61566 20.3844C2.20003 21.0375 2.99066 21.3813 3.85003 21.3813H18.1157C18.975 21.3813 19.8 21.0031 20.35 20.3844C20.9 19.7656 21.2094 18.9063 21.1063 18.0469ZM19.2157 19.3531C18.9407 19.6625 18.5625 19.8344 18.15 19.8344H3.85003C3.43753 19.8344 3.05941 19.6625 2.78441 19.3531C2.50941 19.0438 2.37191 18.6313 2.44066 18.2188L4.12503 3.43751C4.19378 2.71563 4.81253 2.16563 5.56878 2.16563H16.4313C17.1532 2.16563 17.7719 2.71563 17.875 3.43751L19.5938 18.2531C19.6282 18.6656 19.4907 19.0438 19.2157 19.3531Z" fill=""/>
            <path d="M14.3345 5.29375C13.922 5.39688 13.647 5.80938 13.7501 6.22188C13.7845 6.42813 13.8189 6.63438 13.8189 6.80625C13.8189 8.35313 12.547 9.625 11.0001 9.625C9.45327 9.625 8.1814 8.35313 8.1814 6.80625C8.1814 6.6 8.21577 6.42813 8.25015 6.22188C8.35327 5.80938 8.07827 5.39688 7.66577 5.29375C7.25327 5.19063 6.84077 5.46563 6.73765 5.87813C6.6689 6.1875 6.63452 6.49688 6.63452 6.80625C6.63452 9.2125 8.5939 11.1719 11.0001 11.1719C13.4064 11.1719 15.3658 9.2125 15.3658 6.80625C15.3658 6.49688 15.3314 6.1875 15.2626 5.87813C15.1595 5.46563 14.747 5.225 14.3345 5.29375Z" fill=""/>
          </svg>
        </CardDataStats>

        <CardDataStats title="Active Jobs" total={String(activeJobs)}>
          <svg className="fill-jotofa-navy dark:fill-white" width="20" height="22" viewBox="0 0 20 22" fill="none">
            <path d="M11.7531 16.4312C10.3781 16.4312 9.27808 17.5312 9.27808 18.9062C9.27808 20.2812 10.3781 21.3812 11.7531 21.3812C13.1281 21.3812 14.2281 20.2812 14.2281 18.9062C14.2281 17.5656 13.0937 16.4312 11.7531 16.4312ZM11.7531 19.8687C11.2375 19.8687 10.825 19.4562 10.825 18.9406C10.825 18.425 11.2375 18.0125 11.7531 18.0125C12.2687 18.0125 12.6812 18.425 12.6812 18.9406C12.6812 19.4219 12.2343 19.8687 11.7531 19.8687Z" fill=""/>
            <path d="M5.22183 16.4312C3.84683 16.4312 2.74683 17.5312 2.74683 18.9062C2.74683 20.2812 3.84683 21.3812 5.22183 21.3812C6.59683 21.3812 7.69683 20.2812 7.69683 18.9062C7.69683 17.5656 6.56245 16.4312 5.22183 16.4312Z" fill=""/>
            <path d="M19.0062 0.618744H17.15C16.325 0.618744 15.6031 1.23749 15.5 2.06249L14.95 6.01562H1.37185C1.0281 6.01562 0.684353 6.18749 0.443728 6.46249C0.237478 6.73749 0.134353 7.11562 0.237478 7.45937C0.237478 7.49374 0.237478 7.49374 0.237478 7.52812L2.36873 13.9562C2.50623 14.4375 2.9531 14.7812 3.46873 14.7812H12.9562C14.2281 14.7812 15.3281 13.8187 15.5 12.5469L16.9437 2.26874C16.9437 2.19999 17.0125 2.16562 17.0812 2.16562H18.9375C19.35 2.16562 19.7281 1.82187 19.7281 1.37499C19.7281 0.928119 19.4187 0.618744 19.0062 0.618744Z" fill=""/>
          </svg>
        </CardDataStats>

        <CardDataStats title="Total Applications" total={String(totalApps)}>
          <svg className="fill-jotofa-navy dark:fill-white" width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M21.1063 18.0469L19.3875 3.23126C19.2157 1.71876 17.9438 0.584381 16.3969 0.584381H5.56878C4.05628 0.584381 2.78441 1.71876 2.57816 3.23126L0.859406 18.0469C0.756281 18.9063 1.03128 19.7313 1.61566 20.3844C2.20003 21.0375 2.99066 21.3813 3.85003 21.3813H18.1157C18.975 21.3813 19.8 21.0031 20.35 20.3844C20.9 19.7656 21.2094 18.9063 21.1063 18.0469Z" fill=""/>
            <path d="M14.3345 5.29375C13.922 5.39688 13.647 5.80938 13.7501 6.22188C13.7845 6.42813 13.8189 6.63438 13.8189 6.80625C13.8189 8.35313 12.547 9.625 11.0001 9.625C9.45327 9.625 8.1814 8.35313 8.1814 6.80625C8.1814 6.6 8.21577 6.42813 8.25015 6.22188C8.35327 5.80938 8.07827 5.39688 7.66577 5.29375C7.25327 5.19063 6.84077 5.46563 6.73765 5.87813C6.6689 6.1875 6.63452 6.49688 6.63452 6.80625C6.63452 9.2125 8.5939 11.1719 11.0001 11.1719C13.4064 11.1719 15.3658 9.2125 15.3658 6.80625C15.3658 6.49688 15.3314 6.1875 15.2626 5.87813C15.1595 5.46563 14.747 5.225 14.3345 5.29375Z" fill=""/>
          </svg>
        </CardDataStats>

        <CardDataStats title="Pending Reviews" total={String(pendingApps)}>
          <svg className="fill-jotofa-navy dark:fill-white" width="22" height="18" viewBox="0 0 22 18" fill="none">
            <path d="M7.18418 8.03751C9.31543 8.03751 11.0686 6.35313 11.0686 4.25626C11.0686 2.15938 9.31543 0.475006 7.18418 0.475006C5.05293 0.475006 3.2998 2.15938 3.2998 4.25626C3.2998 6.35313 5.05293 8.03751 7.18418 8.03751ZM7.18418 2.05626C8.45605 2.05626 9.52168 3.05313 9.52168 4.29063C9.52168 5.52813 8.49043 6.52501 7.18418 6.52501C5.87793 6.52501 4.84668 5.52813 4.84668 4.29063C4.84668 3.05313 5.9123 2.05626 7.18418 2.05626Z" fill=""/>
            <path d="M15.8124 9.6875C17.6687 9.6875 19.1468 8.24375 19.1468 6.42188C19.1468 4.6 17.6343 3.15625 15.8124 3.15625C13.9905 3.15625 12.478 4.6 12.478 6.42188C12.478 8.24375 13.9905 9.6875 15.8124 9.6875Z" fill=""/>
            <path d="M15.9843 10.0313H15.6749C14.6437 10.0313 13.6468 10.3406 12.7874 10.8563C11.8593 9.61876 10.3812 8.79376 8.73115 8.79376H5.67178C2.85303 8.82814 0.618652 11.0625 0.618652 13.8469V16.3219C0.618652 16.975 1.13428 17.4906 1.7874 17.4906H20.2468C20.8999 17.4906 21.4499 16.9406 21.4499 16.2875V15.4625C21.4155 12.4719 18.9749 10.0313 15.9843 10.0313Z" fill=""/>
          </svg>
        </CardDataStats>
      </div>

      <div className="mt-4 grid grid-cols-12 gap-4 md:mt-6 md:gap-6 2xl:mt-7.5 2xl:gap-7.5">
        <ChartOne />
        <ChartTwo />
        <ChartThree />
        
        <div className="col-span-12 xl:col-span-8">
          <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-2.5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5">
            <h4 className="mb-6 text-xl font-semibold text-black dark:text-white">
              Recent Applications
            </h4>
            <div className="flex flex-col">
              <div className="grid grid-cols-4 rounded-sm bg-gray-2 dark:bg-meta-4">
                <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Applicant</h5></div>
                <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Job</h5></div>
                <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Status</h5></div>
                <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Date</h5></div>
              </div>
              {recentApps.length === 0 ? (
                <div className="py-8 text-center text-body dark:text-bodydark text-sm">
                  No applications yet
                </div>
              ) : (
                recentApps.map((app, key) => (
                  <div
                    key={app.id}
                    className={`grid grid-cols-4 ${
                      key === recentApps.length - 1 ? '' : 'border-b border-stroke dark:border-strokedark'
                    }`}
                  >
                    <div className="flex items-center gap-3 p-2.5 xl:p-5">
                      <p className="text-sm text-black dark:text-white">
                        {app.first_name} {app.last_name}
                      </p>
                    </div>
                    <div className="flex items-center p-2.5 xl:p-5">
                      <p className="text-sm text-black dark:text-white">{app.job_title || '-'}</p>
                    </div>
                    <div className="flex items-center p-2.5 xl:p-5">
                      <span className={`badge-${app.status} inline-flex rounded px-2 py-1 text-xs font-medium`}>
                        {app.status}
                      </span>
                    </div>
                    <div className="flex items-center p-2.5 xl:p-5">
                      <p className="text-sm text-black dark:text-white">
                        {app.created_at ? new Date(app.created_at).toLocaleDateString() : '-'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="col-span-12 xl:col-span-4">
          <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-6 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5">
            <h4 className="mb-6 text-xl font-semibold text-black dark:text-white">
              Quick Actions
            </h4>
            <div className="flex flex-col gap-3">
              <Link
                to="/applications"
                className="flex items-center gap-3 rounded-sm border border-stroke px-5 py-3 text-sm font-medium text-black hover:bg-gray-2 dark:border-strokedark dark:text-white dark:hover:bg-meta-4"
              >
                <svg className="fill-jotofa-navy dark:fill-white" width="16" height="16" viewBox="0 0 16 16">
                  <path d="M8 0C3.6 0 0 3.6 0 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8z" fill=""/>
                </svg>
                Review Applications
              </Link>
              <Link
                to="/jobs"
                className="flex items-center gap-3 rounded-sm border border-stroke px-5 py-3 text-sm font-medium text-black hover:bg-gray-2 dark:border-strokedark dark:text-white dark:hover:bg-meta-4"
              >
                <svg className="fill-jotofa-navy dark:fill-white" width="16" height="16" viewBox="0 0 16 16">
                  <path d="M15 4H1c-.6 0-1 .4-1 1v10c0 .6.4 1 1 1h14c.6 0 1-.4 1-1V5c0-.6-.4-1-1-1z" fill=""/>
                </svg>
                Manage Jobs
              </Link>
              <Link
                to="/contacts"
                className="flex items-center gap-3 rounded-sm border border-stroke px-5 py-3 text-sm font-medium text-black hover:bg-gray-2 dark:border-strokedark dark:text-white dark:hover:bg-meta-4"
              >
                <svg className="fill-jotofa-navy dark:fill-white" width="16" height="16" viewBox="0 0 16 16">
                  <path d="M8 0C3.6 0 0 3.6 0 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8z" fill=""/>
                </svg>
                View Contacts
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
