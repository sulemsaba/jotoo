import { useState, useEffect, useMemo } from 'react';
import { jobsApi, categoriesApi, subsidiariesApi } from '../api/client';
import type { Job, JobFormData, JobDetail, Category, Subsidiary } from '../types';
import { SwitcherOne } from '../components/Switchers/SwitcherOne';
import { SelectGroupOne } from '../components/Forms/SelectGroup/SelectGroupOne';
import toast from 'react-hot-toast';

const defaultFormData: JobFormData = {
  title: '',
  job_id: '',
  company_name: '',
  location: '',
  remote: false,
  type: 'Full-Time',
  description: '',
  deadline: '',
  category_id: null,
  subsidiary_id: null,
  is_active: true,
  details: [],
};

export function Jobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subsidiaries, setSubsidiaries] = useState<Subsidiary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<JobFormData>(defaultFormData);
  const [saving, setSaving] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [jobsData, catsData, subsData] = await Promise.all([
        jobsApi.list(),
        categoriesApi.list(),
        subsidiariesApi.list(),
      ]);
      setJobs(jobsData);
      setCategories(catsData);
      setSubsidiaries(subsData);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredJobs = useMemo(() => {
    if (!search.trim()) return jobs;
    const q = search.toLowerCase();
    return jobs.filter(
      (j) =>
        j.title?.toLowerCase().includes(q) ||
        j.job_id?.toLowerCase().includes(q) ||
        j.company_name?.toLowerCase().includes(q) ||
        j.location?.toLowerCase().includes(q)
    );
  }, [jobs, search]);

  const openCreate = () => {
    setEditingId(null);
    setForm(defaultFormData);
    setShowForm(true);
  };

  const openEdit = (job: Job) => {
    setEditingId(job.id);
    setForm({
      title: job.title || '',
      job_id: job.job_id || '',
      company_name: job.company_name || '',
      location: job.location || '',
      remote: job.remote || false,
      type: job.type || 'Full-Time',
      description: job.description || '',
      deadline: job.deadline ? job.deadline.split('T')[0] : '',
      category_id: job.category_id || null,
      subsidiary_id: job.subsidiary_id || null,
      is_active: job.is_active ?? true,
      details: job.details || [],
    });
    setShowForm(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editingId) {
        await jobsApi.update(editingId, form);
        toast.success('Job updated');
      } else {
        await jobsApi.create(form);
        toast.success('Job created');
      }
      setShowForm(false);
      loadData();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this job?')) return;
    try {
      await jobsApi.delete(id);
      toast.success('Job deleted');
      loadData();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-jotofa-navy border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search + Add Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <input
            type="text"
            placeholder="Search jobs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded border border-stroke bg-transparent py-2 pl-10 pr-4 text-sm outline-none focus:border-jotofa-navy dark:border-strokedark dark:bg-form-input dark:text-white"
          />
          <svg className="absolute left-3 top-2.5 fill-body dark:fill-bodydark" width="16" height="16" viewBox="0 0 16 16">
            <path d="M15.7 14.3l-3.1-3.1c.9-1.2 1.4-2.6 1.4-4.2 0-3.9-3.1-7-7-7s-7 3.1-7 7 3.1 7 7 7c1.6 0 3-.5 4.2-1.4l3.1 3.1c.2.2.5.3.7.3s.5-.1.7-.3c.4-.4.4-1 0-1.4zM2 7c0-2.8 2.2-5 5-5s5 2.2 5 5-2.2 5-5 5-5-2.2-5-5z"/>
          </svg>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded bg-jotofa-navy px-4 py-2 text-sm font-medium text-white hover:bg-opacity-90 cursor-pointer"
        >
          <svg className="fill-current" width="16" height="16" viewBox="0 0 16 16">
            <path d="M15 7H9V1c0-.6-.4-1-1-1S7 .4 7 1v6H1c-.6 0-1 .4-1 1s.4 1 1 1h6v6c0 .6.4 1 1 1s1-.4 1-1V9h6c.6 0 1-.4 1-1s-.4-1-1-1z"/>
          </svg>
          Add Job
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark max-h-[90vh] overflow-y-auto">
            <div className="border-b border-stroke px-6 py-4 dark:border-strokedark flex items-center justify-between">
              <h3 className="text-xl font-semibold text-black dark:text-white">
                {editingId ? 'Edit Job' : 'Create Job'}
              </h3>
              <button onClick={() => setShowForm(false)} className="text-body hover:text-black dark:text-bodydark cursor-pointer text-2xl">&times;</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2.5 block text-sm font-medium text-black dark:text-white">Job ID</label>
                  <input value={form.job_id} onChange={(e) => setForm({ ...form, job_id: e.target.value })} className="w-full rounded border border-stroke bg-transparent py-3 px-5 text-sm outline-none focus:border-jotofa-navy dark:border-form-strokedark dark:bg-form-input dark:text-white" />
                </div>
                <div>
                  <label className="mb-2.5 block text-sm font-medium text-black dark:text-white">Title</label>
                  <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded border border-stroke bg-transparent py-3 px-5 text-sm outline-none focus:border-jotofa-navy dark:border-form-strokedark dark:bg-form-input dark:text-white" />
                </div>
                <div>
                  <label className="mb-2.5 block text-sm font-medium text-black dark:text-white">Company</label>
                  <input value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} className="w-full rounded border border-stroke bg-transparent py-3 px-5 text-sm outline-none focus:border-jotofa-navy dark:border-form-strokedark dark:bg-form-input dark:text-white" />
                </div>
                <div>
                  <label className="mb-2.5 block text-sm font-medium text-black dark:text-white">Location</label>
                  <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full rounded border border-stroke bg-transparent py-3 px-5 text-sm outline-none focus:border-jotofa-navy dark:border-form-strokedark dark:bg-form-input dark:text-white" />
                </div>
                <div>
                  <SelectGroupOne
                    label="Type"
                    value={form.type}
                    onChange={(v) => setForm({ ...form, type: v })}
                    options={[
                      { value: 'Full-Time', label: 'Full-Time' },
                      { value: 'Part-Time', label: 'Part-Time' },
                      { value: 'Contract', label: 'Contract' },
                      { value: 'Internship', label: 'Internship' },
                    ]}
                  />
                </div>
                <div>
                  <label className="mb-2.5 block text-sm font-medium text-black dark:text-white">Deadline</label>
                  <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="w-full rounded border border-stroke bg-transparent py-3 px-5 text-sm outline-none focus:border-jotofa-navy dark:border-form-strokedark dark:bg-form-input dark:text-white" />
                </div>
                <div>
                  <SelectGroupOne
                    label="Category"
                    value={form.category_id || ''}
                    onChange={(v) => setForm({ ...form, category_id: v || null })}
                    options={categories.map((c) => ({ value: c.id, label: c.name }))}
                    placeholder="Select category"
                  />
                </div>
                <div>
                  <SelectGroupOne
                    label="Subsidiary"
                    value={form.subsidiary_id || ''}
                    onChange={(v) => setForm({ ...form, subsidiary_id: v || null })}
                    options={subsidiaries.map((s) => ({ value: s.id, label: s.name }))}
                    placeholder="Select subsidiary"
                  />
                </div>
              </div>
              <div>
                <label className="mb-2.5 block text-sm font-medium text-black dark:text-white">Description</label>
                <textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded border border-stroke bg-transparent py-3 px-5 text-sm outline-none focus:border-jotofa-navy dark:border-form-strokedark dark:bg-form-input dark:text-white" />
              </div>
              <div className="flex items-center gap-6">
                <SwitcherOne enabled={form.remote} onChange={(v) => setForm({ ...form, remote: v })} label="Remote" />
                <SwitcherOne enabled={form.is_active} onChange={(v) => setForm({ ...form, is_active: v })} label="Active" />
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-stroke px-6 py-4 dark:border-strokedark">
              <button onClick={() => setShowForm(false)} className="rounded border border-stroke px-5 py-2 text-sm font-medium text-black hover:bg-gray-2 dark:border-strokedark dark:text-white dark:hover:bg-meta-4 cursor-pointer">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="rounded bg-jotofa-navy px-5 py-2 text-sm font-medium text-white hover:bg-opacity-90 disabled:opacity-50 cursor-pointer">
                {saving ? 'Saving...' : editingId ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Jobs Table */}
      <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-2.5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5">
        <h4 className="mb-6 text-xl font-semibold text-black dark:text-white">
          All Jobs ({filteredJobs.length})
        </h4>
        <div className="flex flex-col">
          <div className="grid grid-cols-7 rounded-sm bg-gray-2 dark:bg-meta-4">
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Job ID</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Title</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Company</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Location</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Type</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Status</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Actions</h5></div>
          </div>
          {filteredJobs.length === 0 ? (
            <div className="py-10 text-center text-body dark:text-bodydark text-sm">No jobs found</div>
          ) : (
            filteredJobs.map((job, key) => (
              <div key={job.id}>
                <div className={`grid grid-cols-7 items-center ${key === filteredJobs.length - 1 ? '' : 'border-b border-stroke dark:border-strokedark'}`}>
                  <div className="p-2.5 xl:p-5"><p className="text-sm text-black dark:text-white font-mono">{job.job_id}</p></div>
                  <div className="p-2.5 xl:p-5"><p className="text-sm text-black dark:text-white">{job.title}</p></div>
                  <div className="p-2.5 xl:p-5"><p className="text-sm text-black dark:text-white">{job.company_name}</p></div>
                  <div className="p-2.5 xl:p-5"><p className="text-sm text-black dark:text-white">{job.location}</p></div>
                  <div className="p-2.5 xl:p-5"><span className="inline-flex rounded bg-jotofa-navy/10 px-2 py-1 text-xs font-medium text-jotofa-navy dark:bg-jotofa-navy/30 dark:text-jotofa-gold">{job.type}</span></div>
                  <div className="p-2.5 xl:p-5">
                    <span className={`inline-flex rounded px-2 py-1 text-xs font-medium ${job.is_active ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                      {job.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="p-2.5 xl:p-5">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(job)} className="text-jotofa-navy hover:text-jotofa-gold dark:text-bodydark dark:hover:text-jotofa-gold cursor-pointer" title="Edit">
                        <svg className="fill-current" width="16" height="16" viewBox="0 0 16 16"><path d="M13.5.5l2 2L5 13l-3 1 1-3L13.5.5z"/></svg>
                      </button>
                      <button onClick={() => handleDelete(job.id)} className="text-meta-1 hover:text-red-700 cursor-pointer" title="Delete">
                        <svg className="fill-current" width="16" height="16" viewBox="0 0 16 16"><path d="M2 4h12v12H2V4zm3-3h6v2H5V1z"/></svg>
                      </button>
                      <button onClick={() => setExpandedId(expandedId === job.id ? null : job.id)} className="text-body hover:text-black dark:text-bodydark dark:hover:text-white cursor-pointer" title="Details">
                        <svg className={`fill-current transition ${expandedId === job.id ? 'rotate-180' : ''}`} width="12" height="8" viewBox="0 0 12 8"><path d="M6 8L0 0h12L6 8z"/></svg>
                      </button>
                    </div>
                  </div>
                </div>
                {expandedId === job.id && job.details && job.details.length > 0 && (
                  <div className="bg-gray-2 dark:bg-meta-4 px-5 py-4">
                    <h6 className="mb-2 text-sm font-semibold text-black dark:text-white">Details</h6>
                    {job.details.map((d, i) => (
                      <div key={i} className="mb-2">
                        <span className="text-xs font-medium text-body dark:text-bodydark uppercase">{d.section}:</span>
                        <p className="text-sm text-black dark:text-white">{d.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
