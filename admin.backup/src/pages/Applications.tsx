import { useEffect, useState, useMemo } from 'react';
import { applicationsApi } from '../api/client';
import { Modal } from '../components/Modal';
import type { Application, ApplicationStatus } from '../types';
import {
  FileText,
  Search,
  Loader2,
  RefreshCw,
  ChevronDown,
  Mail,
  Phone,
  Calendar,
  Eye,
} from 'lucide-react';

const statusOptions: ApplicationStatus[] = ['pending', 'reviewing', 'shortlisted', 'rejected', 'hired'];

const statusBadgeClass: Record<ApplicationStatus, string> = {
  pending: 'badge-pending',
  reviewing: 'badge-reviewed',
  shortlisted: 'badge-shortlisted',
  rejected: 'badge-rejected',
  hired: 'badge-hired',
};

const statusDotClass: Record<ApplicationStatus, string> = {
  pending: 'bg-amber-400',
  reviewing: 'bg-blue-400',
  shortlisted: 'bg-purple-400',
  rejected: 'bg-red-400',
  hired: 'bg-emerald-400',
};

export function Applications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [viewApp, setViewApp] = useState<Application | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await applicationsApi.list();
      setApplications(data);
    } catch (err) {
      console.error('Failed to load applications:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch =
        !search ||
        app.first_name.toLowerCase().includes(search.toLowerCase()) ||
        app.last_name.toLowerCase().includes(search.toLowerCase()) ||
        app.email.toLowerCase().includes(search.toLowerCase()) ||
        (app.job_title || '').toLowerCase().includes(search.toLowerCase());
      const matchesStatus = !filterStatus || app.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [applications, search, filterStatus]);

  const handleStatusChange = async (id: string, status: ApplicationStatus) => {
    setUpdatingId(id);
    try {
      await applicationsApi.updateStatus(id, status);
      setApplications((prev) =>
        prev.map((app) => (app.id === id ? { ...app, status } : app))
      );
    } catch (err) {
      console.error('Failed to update application status:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const statusBadge = (status: ApplicationStatus) => (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadgeClass[status]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass[status]}`} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: applications.length };
    statusOptions.forEach((s) => {
      counts[s] = applications.filter((a) => a.status === s).length;
    });
    return counts;
  }, [applications]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Applications</h1>
          <p className="text-gray-500 mt-1">Review and manage job applications</p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-1 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: '', label: 'All', count: statusCounts.all },
          ...statusOptions.map((s) => ({
            key: s,
            label: s.charAt(0).toUpperCase() + s.slice(1),
            count: statusCounts[s] || 0,
          })),
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilterStatus(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              filterStatus === tab.key
                ? 'bg-navy-900 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {tab.label}
            <span className="ml-1.5 text-xs opacity-75">({tab.count})</span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or job title..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
          />
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-3">Applicant</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Job</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Applied</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <Loader2 className="w-6 h-6 text-navy-400 animate-spin mx-auto" />
                    <p className="text-gray-400 mt-2 text-sm">Loading applications...</p>
                  </td>
                </tr>
              ) : filteredApplications.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <FileText className="w-10 h-10 text-gray-300 mx-auto" />
                    <p className="text-gray-400 mt-2">No applications found</p>
                  </td>
                </tr>
              ) : (
                filteredApplications.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-navy-100 flex items-center justify-center text-navy-900 text-xs font-bold">
                          {app.first_name.charAt(0)}{app.last_name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-navy-900">
                            {app.first_name} {app.last_name}
                          </p>
                          {app.phone && (
                            <p className="text-xs text-gray-400">{app.phone}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-sm text-gray-500">{app.email}</td>
                    <td className="px-6 py-3 text-sm text-gray-600 max-w-48 truncate">
                      {app.job_title || app.job_id_str || `Job #${app.job_id}`}
                    </td>
                    <td className="px-6 py-3">{statusBadge(app.status)}</td>
                    <td className="px-6 py-3 text-sm text-gray-500">
                      {new Date(app.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setViewApp(app)}
                          className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors cursor-pointer"
                          title="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <div className="relative">
                          <select
                            value={app.status}
                            onChange={(e) =>
                              handleStatusChange(app.id, e.target.value as ApplicationStatus)
                            }
                            disabled={updatingId === app.id}
                            className="appearance-none text-xs bg-gray-50 border border-gray-200 rounded-md px-2 py-1 pr-6 focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-700 cursor-pointer disabled:opacity-50"
                          >
                            {statusOptions.map((s) => (
                              <option key={s} value={s}>
                                {s.charAt(0).toUpperCase() + s.slice(1)}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {filteredApplications.length > 0 && (
          <div className="px-6 py-3 border-t border-gray-200 bg-gray-50 text-sm text-gray-500">
            Showing {filteredApplications.length} of {applications.length} applications
          </div>
        )}
      </div>

      {/* View Application Modal */}
      <Modal
        isOpen={viewApp !== null}
        onClose={() => setViewApp(null)}
        title="Application Details"
        size="lg"
      >
        {viewApp && (
          <div className="space-y-5">
            {/* Applicant Info */}
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl bg-navy-100 flex items-center justify-center text-navy-900 text-lg font-bold flex-shrink-0">
                {viewApp.first_name.charAt(0)}{viewApp.last_name.charAt(0)}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-navy-900">
                  {viewApp.first_name} {viewApp.last_name}
                </h3>
                <div className="flex flex-wrap gap-3 mt-1 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" />
                    {viewApp.email}
                  </span>
                  {viewApp.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" />
                      {viewApp.phone}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Applied {new Date(viewApp.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center justify-between bg-gray-50 rounded-lg p-4">
              <div>
                <p className="text-sm text-gray-500">Current Status</p>
                <div className="mt-1">{statusBadge(viewApp.status)}</div>
              </div>
              <select
                value={viewApp.status}
                onChange={async (e) => {
                  const newStatus = e.target.value as ApplicationStatus;
                  await handleStatusChange(viewApp.id, newStatus);
                  setViewApp((prev) => (prev ? { ...prev, status: newStatus } : null));
                }}
                className="appearance-none text-sm bg-white border border-gray-300 rounded-lg px-3 py-2 pr-8 focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-700 cursor-pointer"
              >
                {statusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Applied Job */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-1">Applied For</h4>
              <p className="text-sm text-navy-900 bg-gray-50 p-3 rounded-lg">
                {viewApp.job_title || viewApp.job_id_str || `Job #${viewApp.job_id}`}
              </p>
            </div>

            {/* Cover Letter */}
            {(viewApp.cover_letter_text || viewApp.cover_letter_url) && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-1">Cover Letter</h4>
                {viewApp.cover_letter_text && (
                  <div className="text-sm text-gray-600 bg-gray-50 p-4 rounded-lg whitespace-pre-wrap max-h-64 overflow-y-auto">
                    {viewApp.cover_letter_text}
                  </div>
                )}
                {viewApp.cover_letter_url && (
                  <a
                    href={viewApp.cover_letter_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-2 text-sm text-navy-600 hover:text-navy-800 bg-navy-50 px-3 py-2 rounded-lg"
                  >
                    <FileText className="w-4 h-4" />
                    View Cover Letter File
                  </a>
                )}
              </div>
            )}

            {/* Resume */}
            {viewApp.resume_url && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-1">Resume</h4>
                <a
                  href={viewApp.resume_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-navy-600 hover:text-navy-800 bg-navy-50 px-3 py-2 rounded-lg"
                >
                  <FileText className="w-4 h-4" />
                  View Resume
                </a>
              </div>
            )}

            {viewApp.certificate_urls && viewApp.certificate_urls.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-1">Certificates</h4>
                <div className="flex flex-wrap gap-2">
                  {viewApp.certificate_urls.map((url, index) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-navy-600 hover:text-navy-800 bg-navy-50 px-3 py-2 rounded-lg"
                    >
                      <FileText className="w-4 h-4" />
                      Certificate {index + 1}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
