import { useState, useEffect, useMemo } from 'react';
import { applicationsApi } from '../api/client';
import type { Application, ApplicationStatus } from '../types';
import toast from 'react-hot-toast';

const statusColors: Record<ApplicationStatus, string> = {
  pending: 'badge-pending',
  reviewing: 'badge-reviewed',
  shortlisted: 'badge-shortlisted',
  rejected: 'badge-rejected',
  hired: 'badge-hired',
};

export function Applications() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    try { setApps(await applicationsApi.list()); } catch (err: any) { toast.error(err.message); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    let result = apps;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(a =>
        `${a.first_name} ${a.last_name}`.toLowerCase().includes(q) ||
        a.email?.toLowerCase().includes(q) ||
        a.job_title?.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== 'all') {
      result = result.filter(a => a.status === statusFilter);
    }
    return result;
  }, [apps, search, statusFilter]);

  const updateStatus = async (id: string, status: ApplicationStatus) => {
    setUpdating(true);
    try {
      const updated = await applicationsApi.updateStatus(id, status);
      setApps(apps.map(a => a.id === id ? updated : a));
      if (selectedApp?.id === id) setSelectedApp(updated);
      toast.success(`Status updated to ${status}`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const exportCSV = () => {
    const headers = ['First Name', 'Last Name', 'Email', 'Phone', 'Job Title', 'Company', 'Status', 'Date'];
    const rows = filtered.map(a => [
      a.first_name, a.last_name, a.email, a.phone || '',
      a.job_title || '', a.company_name || '', a.status,
      a.created_at ? new Date(a.created_at).toLocaleDateString() : ''
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${v}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'applications.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="flex h-40 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-jotofa-navy border-t-transparent"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <input type="text" placeholder="Search applicants..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-64 rounded border border-stroke bg-transparent py-2 pl-10 pr-4 text-sm outline-none focus:border-jotofa-navy dark:border-strokedark dark:bg-form-input dark:text-white" />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded border border-stroke bg-transparent py-2 px-3 text-sm outline-none focus:border-jotofa-navy dark:border-strokedark dark:bg-form-input dark:text-white">
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="reviewing">Reviewing</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="rejected">Rejected</option>
            <option value="hired">Hired</option>
          </select>
        </div>
        <button onClick={exportCSV} className="inline-flex items-center gap-2 rounded border border-stroke px-4 py-2 text-sm font-medium text-black hover:bg-gray-2 dark:border-strokedark dark:text-white dark:hover:bg-meta-4 cursor-pointer">
          <svg className="fill-current" width="16" height="16" viewBox="0 0 16 16"><path d="M10 12H6l4 4 4-4h-3V0H6v4h4V2h1v10h-1z"/></svg>
          Export CSV
        </button>
      </div>

      <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-2.5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5">
        <h4 className="mb-6 text-xl font-semibold text-black dark:text-white">
          Applications ({filtered.length})
        </h4>
        <div className="flex flex-col">
          <div className="grid grid-cols-6 rounded-sm bg-gray-2 dark:bg-meta-4">
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Applicant</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Email</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Job</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Status</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Date</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Action</h5></div>
          </div>
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-body dark:text-bodydark text-sm">No applications found</div>
          ) : (
            filtered.map((app, key) => (
              <div key={app.id} className={`grid grid-cols-6 items-center ${key === filtered.length - 1 ? '' : 'border-b border-stroke dark:border-strokedark'}`}>
                <div className="p-2.5 xl:p-5"><p className="text-sm font-medium text-black dark:text-white">{app.first_name} {app.last_name}</p></div>
                <div className="p-2.5 xl:p-5"><p className="text-sm text-body dark:text-bodydark">{app.email}</p></div>
                <div className="p-2.5 xl:p-5"><p className="text-sm text-black dark:text-white">{app.job_title || '-'}</p></div>
                <div className="p-2.5 xl:p-5">
                  <span className={`${statusColors[app.status] || 'badge-pending'} inline-flex rounded px-2 py-1 text-xs font-medium capitalize`}>
                    {app.status}
                  </span>
                </div>
                <div className="p-2.5 xl:p-5"><p className="text-sm text-body dark:text-bodydark">{app.created_at ? new Date(app.created_at).toLocaleDateString() : '-'}</p></div>
                <div className="p-2.5 xl:p-5">
                  <button onClick={() => setSelectedApp(app)} className="rounded bg-jotofa-navy/10 px-3 py-1 text-xs font-medium text-jotofa-navy hover:bg-jotofa-navy hover:text-white dark:bg-jotofa-navy/30 dark:text-jotofa-gold dark:hover:bg-jotofa-navy cursor-pointer">
                    View
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelectedApp(null)}>
          <div className="w-full max-w-lg rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark" onClick={(e) => e.stopPropagation()}>
            <div className="border-b border-stroke px-6 py-4 dark:border-strokedark flex items-center justify-between">
              <h3 className="text-xl font-semibold text-black dark:text-white">{selectedApp.first_name} {selectedApp.last_name}</h3>
              <button onClick={() => setSelectedApp(null)} className="text-body hover:text-black dark:text-bodydark cursor-pointer text-2xl">&times;</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="font-medium text-body dark:text-bodydark">Email:</span><p className="text-black dark:text-white">{selectedApp.email}</p></div>
                <div><span className="font-medium text-body dark:text-bodydark">Phone:</span><p className="text-black dark:text-white">{selectedApp.phone || '-'}</p></div>
                <div><span className="font-medium text-body dark:text-bodydark">Job:</span><p className="text-black dark:text-white">{selectedApp.job_title || '-'}</p></div>
                <div><span className="font-medium text-body dark:text-bodydark">Company:</span><p className="text-black dark:text-white">{selectedApp.company_name || '-'}</p></div>
              </div>
              {selectedApp.resume_url && (
                <div><a href={selectedApp.resume_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-jotofa-navy hover:text-jotofa-gold dark:text-jotofa-gold">
                  <svg className="fill-current" width="16" height="16" viewBox="0 0 16 16"><path d="M10 12H6l4 4 4-4h-3V0H6v4h4V2h1v10h-1z"/></svg>
                  View Resume
                </a></div>
              )}
              {selectedApp.cover_letter_text && (
                <div><span className="block text-sm font-medium text-body dark:text-bodydark mb-1">Cover Letter:</span><p className="text-sm text-black dark:text-white whitespace-pre-wrap">{selectedApp.cover_letter_text}</p></div>
              )}
              <div>
                <span className="block text-sm font-medium text-body dark:text-bodydark mb-2">Status:</span>
                <div className="flex flex-wrap gap-2">
                  {(['pending', 'reviewing', 'shortlisted', 'rejected', 'hired'] as ApplicationStatus[]).map((s) => (
                    <button key={s} onClick={() => updateStatus(selectedApp.id, s)} disabled={updating || selectedApp.status === s}
                      className={`rounded px-3 py-1 text-xs font-medium capitalize cursor-pointer ${
                        selectedApp.status === s
                          ? 'bg-jotofa-navy text-white'
                          : 'border border-stroke text-body hover:bg-gray-2 dark:border-strokedark dark:text-bodydark dark:hover:bg-meta-4'
                      } ${updating ? 'opacity-50' : ''}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
