import { useEffect, useState } from 'react';
import { dashboardApi, applicationsApi } from '../api/client';
import { StatCard } from '../components/StatCard';
import type { DashboardStats, Application } from '../types';
import { Briefcase, FileText, Building2, Tags, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentApplications, setRecentApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [dashboardStats, applications] = await Promise.all([
          dashboardApi.getStats(),
          applicationsApi.list(),
        ]);
        setStats(dashboardStats);
        setRecentApplications(applications.slice(0, 5));
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const statusBadge = (status: string) => {
    const classes: Record<string, string> = {
      pending: 'badge-pending',
      reviewing: 'badge-reviewed',
      shortlisted: 'badge-shortlisted',
      rejected: 'badge-rejected',
      hired: 'badge-hired',
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${classes[status] || 'bg-gray-100 text-gray-600'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-navy-200 border-t-navy-900 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your recruitment platform</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Jobs"
          value={stats?.total_jobs ?? 0}
          icon={<Briefcase className="w-6 h-6" />}
          color="bg-navy-900"
        />
        <StatCard
          title="Active Jobs"
          value={stats?.active_jobs ?? 0}
          icon={<Clock className="w-6 h-6" />}
          color="bg-emerald-600"
        />
        <StatCard
          title="Applications"
          value={stats?.total_applications ?? 0}
          icon={<FileText className="w-6 h-6" />}
          color="bg-amber-500"
        />
        <StatCard
          title="Subsidiaries"
          value={stats?.total_subsidiaries ?? 0}
          icon={<Building2 className="w-6 h-6" />}
          color="bg-violet-600"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div className="flex items-center gap-3">
            <div className="bg-amber-100 p-2 rounded-lg">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Pending Applications</p>
              <p className="text-xl font-bold text-navy-900">{stats?.pending_applications ?? 0}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <Tags className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Categories</p>
              <p className="text-xl font-bold text-navy-900">{stats?.total_categories ?? 0}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-100 p-2 rounded-lg">
              <Briefcase className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Active Rate</p>
              <p className="text-xl font-bold text-navy-900">
                {stats?.total_jobs ? Math.round(((stats.active_jobs ?? 0) / stats.total_jobs) * 100) : 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Applications & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Applications */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h3 className="font-semibold text-navy-900">Recent Applications</h3>
            <Link
              to="/applications"
              className="text-sm text-navy-600 hover:text-navy-800 flex items-center gap-1"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-3">Applicant</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentApplications.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-gray-400">
                      No applications yet
                    </td>
                  </tr>
                ) : (
                  recentApplications.map((app) => (
                    <tr key={app.id} className="hover:bg-gray-50">
                      <td className="px-6 py-3 text-sm font-medium text-navy-900">
                        {app.first_name} {app.last_name}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-500">{app.email}</td>
                      <td className="px-6 py-3">{statusBadge(app.status)}</td>
                      <td className="px-6 py-3 text-sm text-gray-500">
                        {new Date(app.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-navy-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link
              to="/jobs"
              className="flex items-center gap-3 p-3 rounded-lg bg-navy-900 text-white hover:bg-navy-800 transition-colors"
            >
              <Briefcase className="w-5 h-5" />
              <span className="text-sm font-medium">Manage Jobs</span>
            </Link>
            <Link
              to="/subsidiaries"
              className="flex items-center gap-3 p-3 rounded-lg bg-gray-100 text-navy-900 hover:bg-gray-200 transition-colors"
            >
              <Building2 className="w-5 h-5" />
              <span className="text-sm font-medium">Manage Subsidiaries</span>
            </Link>
            <Link
              to="/categories"
              className="flex items-center gap-3 p-3 rounded-lg bg-gray-100 text-navy-900 hover:bg-gray-200 transition-colors"
            >
              <Tags className="w-5 h-5" />
              <span className="text-sm font-medium">Manage Categories</span>
            </Link>
            <Link
              to="/applications"
              className="flex items-center gap-3 p-3 rounded-lg bg-gray-100 text-navy-900 hover:bg-gray-200 transition-colors"
            >
              <FileText className="w-5 h-5" />
              <span className="text-sm font-medium">Review Applications</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
