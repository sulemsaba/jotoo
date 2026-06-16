import { useEffect, useState, useMemo } from 'react';
import { jobsApi, subsidiariesApi, categoriesApi } from '../api/client';
import { Modal } from '../components/Modal';
import type { Job, JobFormData, JobDetail, Subsidiary, Category } from '../types';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Briefcase,
  MapPin,
  Building2,
  X,
  ChevronDown,
  Loader2,
  RefreshCw,
} from 'lucide-react';

const emptyJobForm: JobFormData = {
  title: '',
  job_id: '',
  company_name: '',
  location: '',
  remote: false,
  type: 'Full-time',
  description: '',
  deadline: '',
  category_id: null,
  subsidiary_id: null,
  is_active: true,
  details: [],
};

const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'];

export function Jobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [subsidiaries, setSubsidiaries] = useState<Subsidiary[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterSubsidiary, setFilterSubsidiary] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [formData, setFormData] = useState<JobFormData>(emptyJobForm);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [jobsData, subsData, catData] = await Promise.all([
        jobsApi.list(),
        subsidiariesApi.list(),
        categoriesApi.list(),
      ]);
      setJobs(jobsData);
      setSubsidiaries(subsData);
      setCategories(catData);
    } catch (err) {
      console.error('Failed to load jobs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesSearch =
        !search ||
        job.title.toLowerCase().includes(search.toLowerCase()) ||
        job.job_id.toLowerCase().includes(search.toLowerCase()) ||
        job.company_name.toLowerCase().includes(search.toLowerCase()) ||
        job.location.toLowerCase().includes(search.toLowerCase());
      const matchesSubsidiary = !filterSubsidiary || job.subsidiary_id === filterSubsidiary;
      const matchesCategory = !filterCategory || job.category_id === filterCategory;
      return matchesSearch && matchesSubsidiary && matchesCategory;
    });
  }, [jobs, search, filterSubsidiary, filterCategory]);

  const openCreateModal = () => {
    setEditingJob(null);
    setFormData({
      ...emptyJobForm,
      details: [
        { section: 'qualifications', content: '', sort_order: 0 },
        { section: 'responsibilities', content: '', sort_order: 1 },
        { section: 'requirements', content: '', sort_order: 2 },
        { section: 'benefits', content: '', sort_order: 3 },
      ],
    });
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = async (job: Job) => {
    setEditingJob(job);
    setError('');
    try {
      const fullJob = await jobsApi.get(job.id);
      setFormData({
        title: fullJob.title,
        job_id: fullJob.job_id,
        company_name: fullJob.company_name,
        location: fullJob.location,
        remote: fullJob.remote,
        type: fullJob.type,
        description: fullJob.description || '',
        deadline: fullJob.deadline ? fullJob.deadline.split('T')[0] : '',
        category_id: fullJob.category_id || null,
        subsidiary_id: fullJob.subsidiary_id || null,
        is_active: fullJob.is_active,
        details: fullJob.details?.length
          ? fullJob.details.map((d, i) => ({
              id: d.id,
              section: d.section,
              content: d.content,
              sort_order: d.sort_order ?? i,
            }))
          : [
              { section: 'qualifications', content: '', sort_order: 0 },
              { section: 'responsibilities', content: '', sort_order: 1 },
              { section: 'requirements', content: '', sort_order: 2 },
              { section: 'benefits', content: '', sort_order: 3 },
            ],
      });
      setIsModalOpen(true);
    } catch (err) {
      setError('Failed to load job details');
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError('');
    try {
      if (editingJob) {
        await jobsApi.update(editingJob.id, formData);
      } else {
        await jobsApi.create(formData);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save job');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await jobsApi.delete(id);
      setDeleteConfirm(null);
      loadData();
    } catch (err) {
      console.error('Failed to delete job:', err);
    }
  };

  const addDetail = () => {
    setFormData((prev) => ({
      ...prev,
      details: [
        ...prev.details,
        { section: 'custom', content: '', sort_order: prev.details.length },
      ],
    }));
  };

  const removeDetail = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      details: prev.details.filter((_, i) => i !== index),
    }));
  };

  const updateDetail = (index: number, field: keyof JobDetail, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      details: prev.details.map((d, i) => (i === index ? { ...d, [field]: value } : d)),
    }));
  };

  const typeBadge = (type: string) => {
    const colors: Record<string, string> = {
      'full-time': 'bg-emerald-100 text-emerald-700',
      'part-time': 'bg-blue-100 text-blue-700',
      contract: 'bg-amber-100 text-amber-700',
      internship: 'bg-purple-100 text-purple-700',
      remote: 'bg-rose-100 text-rose-700',
    };
    const key = type.toLowerCase();
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[key] || 'bg-gray-100 text-gray-600'}`}>
        {type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' ')}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Jobs</h1>
          <p className="text-gray-500 mt-1">Manage job postings across your organization</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-navy-900 text-white px-4 py-2.5 rounded-lg hover:bg-navy-800 transition-colors text-sm font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create Job
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs by title, ID, company, or location..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
            />
          </div>
          <div className="relative">
            <select
              value={filterSubsidiary}
              onChange={(e) => setFilterSubsidiary(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900 bg-white cursor-pointer"
            >
              <option value="">All Subsidiaries</option>
              {subsidiaries.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
          <div className="relative">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900 bg-white cursor-pointer"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
          <button
            onClick={loadData}
            className="flex items-center gap-1 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Jobs Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-3">Job ID</th>
                <th className="px-6 py-3">Title</th>
                <th className="px-6 py-3">Company</th>
                <th className="px-6 py-3">Location</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Deadline</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <Loader2 className="w-6 h-6 text-navy-400 animate-spin mx-auto" />
                    <p className="text-gray-400 mt-2 text-sm">Loading jobs...</p>
                  </td>
                </tr>
              ) : filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <Briefcase className="w-10 h-10 text-gray-300 mx-auto" />
                    <p className="text-gray-400 mt-2">No jobs found</p>
                    <button
                      onClick={openCreateModal}
                      className="mt-2 text-sm text-navy-600 hover:text-navy-800 cursor-pointer"
                    >
                      Create your first job
                    </button>
                  </td>
                </tr>
              ) : (
                filteredJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 text-sm font-mono text-gray-500">{job.job_id}</td>
                    <td className="px-6 py-3">
                      <div>
                        <p className="text-sm font-medium text-navy-900">{job.title}</p>
                        {job.remote && (
                          <span className="text-xs text-emerald-600">Remote</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <Building2 className="w-3.5 h-3.5" />
                        {job.company_name}
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <MapPin className="w-3.5 h-3.5" />
                        {job.location}
                      </div>
                    </td>
                    <td className="px-6 py-3">{typeBadge(job.type)}</td>
                    <td className="px-6 py-3 text-sm text-gray-500">
                      {job.deadline ? new Date(job.deadline).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(job)}
                          className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(job.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {filteredJobs.length > 0 && (
          <div className="px-6 py-3 border-t border-gray-200 bg-gray-50 text-sm text-gray-500">
            Showing {filteredJobs.length} of {jobs.length} jobs
          </div>
        )}
      </div>

      {/* Create/Edit Job Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingJob ? 'Edit Job' : 'Create New Job'}
        size="xl"
      >
        <div className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Job Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
                placeholder="e.g., Senior Software Engineer"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Job ID *</label>
              <input
                type="text"
                value={formData.job_id}
                onChange={(e) => setFormData((p) => ({ ...p, job_id: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
                placeholder="e.g., JG-2024-001"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
              <input
                type="text"
                value={formData.company_name}
                onChange={(e) => setFormData((p) => ({ ...p, company_name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
                placeholder="e.g., JOTOFA Group"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
                placeholder="e.g., Dar es Salaam, Tanzania"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Job Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData((p) => ({ ...p, type: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900 bg-white"
              >
                {jobTypes.map((t) => (
                  <option key={t} value={t}>
                    {t.charAt(0).toUpperCase() + t.slice(1).replace('-', ' ')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subsidiary</label>
              <select
                value={formData.subsidiary_id || ''}
                onChange={(e) => setFormData((p) => ({ ...p, subsidiary_id: e.target.value || null }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900 bg-white"
              >
                <option value="">Select subsidiary</option>
                {subsidiaries.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={formData.category_id || ''}
                onChange={(e) => setFormData((p) => ({ ...p, category_id: e.target.value || null }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900 bg-white"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
              <input
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData((p) => ({ ...p, deadline: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
              />
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.remote}
                  onChange={(e) => setFormData((p) => ({ ...p, remote: e.target.checked }))}
                  className="w-4 h-4 text-navy-900 rounded border-gray-300 focus:ring-navy-500"
                />
                <span className="text-sm text-gray-700">Remote Position</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none resize-none text-gray-900"
              placeholder="Job description..."
            />
          </div>

          {/* Dynamic Detail Sections */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">Job Details Sections</label>
              <button
                type="button"
                onClick={addDetail}
                className="text-sm text-navy-600 hover:text-navy-800 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Section
              </button>
            </div>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {formData.details.map((detail, index) => (
                <div key={index} className="flex gap-2 items-start bg-gray-50 p-3 rounded-lg">
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={detail.section}
                      onChange={(e) => updateDetail(index, 'section', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 rounded text-xs focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
                      placeholder="Section name (e.g., qualifications)"
                    />
                    <textarea
                      value={detail.content}
                      onChange={(e) => updateDetail(index, 'content', e.target.value)}
                      rows={3}
                      className="w-full px-2 py-1 border border-gray-300 rounded text-xs focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none resize-none text-gray-900"
                      placeholder="Section content..."
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeDetail(index)}
                    className="p-1 rounded hover:bg-red-100 text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 bg-navy-900 text-white rounded-lg text-sm font-medium hover:bg-navy-800 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
              {editingJob ? 'Update Job' : 'Create Job'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Job"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete this job? This action cannot be undone.
          </p>
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={() => setDeleteConfirm(null)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors cursor-pointer"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
