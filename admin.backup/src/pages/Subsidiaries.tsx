import { useEffect, useState } from 'react';
import { subsidiariesApi } from '../api/client';
import { Modal } from '../components/Modal';
import type { Subsidiary, SubsidiaryFormData, SubsidiaryStat } from '../types';
import {
  Plus,
  Edit2,
  Trash2,
  Building2,
  X,
  Loader2,
  RefreshCw,
} from 'lucide-react';

const emptyForm: SubsidiaryFormData = {
  key: '',
  label: '',
  name: '',
  tagline: '',
  logo: '',
  hero_image: '',
  is_active: true,
  sort_order: 0,
  stats: [],
};

export function Subsidiaries() {
  const [subsidiaries, setSubsidiaries] = useState<Subsidiary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<Subsidiary | null>(null);
  const [formData, setFormData] = useState<SubsidiaryFormData>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await subsidiariesApi.list();
      setSubsidiaries(data);
    } catch (err) {
      console.error('Failed to load subsidiaries:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingSub(null);
    setFormData({ ...emptyForm, stats: [] });
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (sub: Subsidiary) => {
    setEditingSub(sub);
    setFormData({
      key: sub.key,
      label: sub.label,
      name: sub.name,
      tagline: sub.tagline || '',
      logo: sub.logo || '',
      hero_image: sub.hero_image || '',
      is_active: sub.is_active,
      sort_order: sub.sort_order,
      stats: sub.stats?.map((s) => ({ ...s })) || [],
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError('');
    try {
      if (editingSub) {
        await subsidiariesApi.update(editingSub.id, formData);
      } else {
        await subsidiariesApi.create(formData);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save subsidiary');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await subsidiariesApi.delete(id);
      setDeleteConfirm(null);
      loadData();
    } catch (err) {
      console.error('Failed to delete subsidiary:', err);
    }
  };

  const addStat = () => {
    setFormData((prev) => ({
      ...prev,
      stats: [...prev.stats, { label: '', value: '', sort_order: prev.stats.length }],
    }));
  };

  const removeStat = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      stats: prev.stats.filter((_, i) => i !== index),
    }));
  };

  const updateStat = (index: number, field: keyof SubsidiaryStat, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      stats: prev.stats.map((s, i) => (i === index ? { ...s, [field]: value } : s)),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Subsidiaries</h1>
          <p className="text-gray-500 mt-1">Manage companies within the JOTOFA Group</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="flex items-center gap-1 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 bg-navy-900 text-white px-4 py-2.5 rounded-lg hover:bg-navy-800 transition-colors text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Subsidiary
          </button>
        </div>
      </div>

      {/* Subsidiaries Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-navy-400 animate-spin" />
        </div>
      ) : subsidiaries.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Building2 className="w-12 h-12 text-gray-300 mx-auto" />
          <p className="text-gray-400 mt-3">No subsidiaries found</p>
          <button
            onClick={openCreateModal}
            className="mt-3 text-sm text-navy-600 hover:text-navy-800 cursor-pointer"
          >
            Add your first subsidiary
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {subsidiaries.map((sub) => (
            <div
              key={sub.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="bg-navy-900 px-5 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {sub.logo ? (
                      <img
                        src={sub.logo}
                        alt={sub.name}
                        className="w-10 h-10 rounded-lg bg-white object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-navy-700 flex items-center justify-center text-white font-bold text-sm">
                        {sub.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h3 className="text-white font-semibold">{sub.name}</h3>
                      {sub.tagline && (
                        <p className="text-navy-300 text-xs mt-0.5">{sub.tagline}</p>
                      )}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      sub.is_active
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-gray-500/20 text-gray-400'
                    }`}
                  >
                    {sub.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              <div className="px-5 py-4">
                <p className="text-sm text-gray-600 line-clamp-2 mb-3">{sub.label}</p>
                {sub.stats && sub.stats.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    {sub.stats.slice(0, 4).map((stat, i) => (
                      <div key={i} className="bg-gray-50 rounded-lg p-2 text-center">
                        <p className="text-lg font-bold text-navy-900">{stat.value}</p>
                        <p className="text-xs text-gray-500">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-xs font-mono text-gray-400">{sub.key}</p>
              </div>
              <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => openEditModal(sub)}
                  className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors cursor-pointer"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteConfirm(sub.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSub ? 'Edit Subsidiary' : 'Add Subsidiary'}
        size="lg"
      >
        <div className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
                placeholder="e.g., JOTOFA Construction"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Key *</label>
              <input
                type="text"
                value={formData.key}
                onChange={(e) => setFormData((p) => ({ ...p, key: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
                placeholder="e.g., courier"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Navigation Label *</label>
            <input
              type="text"
              value={formData.label}
              onChange={(e) => setFormData((p) => ({ ...p, label: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
              placeholder="e.g., Courier & Logistics"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tagline</label>
            <input
              type="text"
              value={formData.tagline}
              onChange={(e) => setFormData((p) => ({ ...p, tagline: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none resize-none text-gray-900"
              placeholder="e.g., Building the future"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Logo URL</label>
              <input
                type="text"
                value={formData.logo}
                onChange={(e) => setFormData((p) => ({ ...p, logo: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
                placeholder="/images/logo.png"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hero Image URL</label>
              <input
                type="text"
                value={formData.hero_image}
                onChange={(e) => setFormData((p) => ({ ...p, hero_image: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
                placeholder="/images/hero.jpeg"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
            <input
              type="number"
              value={formData.sort_order}
              onChange={(e) => setFormData((p) => ({ ...p, sort_order: Number(e.target.value) }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData((p) => ({ ...p, is_active: e.target.checked }))}
                className="w-4 h-4 text-navy-900 rounded border-gray-300 focus:ring-navy-500"
              />
              <span className="text-sm text-gray-700">Active</span>
            </label>
          </div>

          {/* Dynamic Stats */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">Company Stats</label>
              <button
                type="button"
                onClick={addStat}
                className="text-sm text-navy-600 hover:text-navy-800 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Stat
              </button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {formData.stats.map((stat, index) => (
                <div key={index} className="flex gap-2 items-center bg-gray-50 p-2 rounded-lg">
                  <input
                    type="text"
                    value={stat.label}
                    onChange={(e) => updateStat(index, 'label', e.target.value)}
                    className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
                    placeholder="Label"
                  />
                  <input
                    type="text"
                    value={stat.value}
                    onChange={(e) => updateStat(index, 'value', e.target.value)}
                    className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
                    placeholder="Value"
                  />
                  <input
                    type="number"
                    value={stat.sort_order}
                    onChange={(e) => updateStat(index, 'sort_order', Number(e.target.value))}
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-xs focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
                    placeholder="Order"
                  />
                  <button
                    type="button"
                    onClick={() => removeStat(index)}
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
              {editingSub ? 'Update Subsidiary' : 'Create Subsidiary'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Subsidiary"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete this subsidiary? This action cannot be undone.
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
