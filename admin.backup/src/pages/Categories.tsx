import { useEffect, useState } from 'react';
import { categoriesApi } from '../api/client';
import { Modal } from '../components/Modal';
import type { Category, CategoryFormData } from '../types';
import { Plus, Edit2, Trash2, Tags, Loader2, RefreshCw, X, Check } from 'lucide-react';

const emptyForm: CategoryFormData = {
  name: '',
  is_active: true,
  sort_order: 0,
};

export function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState<CategoryFormData>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [inlineAdd, setInlineAdd] = useState(false);
  const [inlineForm, setInlineForm] = useState({ name: '', sort_order: 0 });

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await categoriesApi.list();
      setCategories(data.sort((a, b) => a.sort_order - b.sort_order));
    } catch (err) {
      console.error('Failed to load categories:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormData({
      ...emptyForm,
      sort_order: categories.length,
    });
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      is_active: cat.is_active,
      sort_order: cat.sort_order,
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError('');
    try {
      if (editingCategory) {
        await categoriesApi.update(editingCategory.id, formData);
      } else {
        await categoriesApi.create(formData);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save category');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await categoriesApi.delete(id);
      setDeleteConfirm(null);
      loadData();
    } catch (err) {
      console.error('Failed to delete category:', err);
    }
  };

  const handleInlineAdd = async () => {
    if (!inlineForm.name.trim()) return;
    try {
      await categoriesApi.create({
        ...inlineForm,
        is_active: true,
        sort_order: inlineForm.sort_order || categories.length,
      });
      setInlineAdd(false);
      setInlineForm({ name: '', sort_order: 0 });
      loadData();
    } catch (err) {
      console.error('Failed to create category:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Categories</h1>
          <p className="text-gray-500 mt-1">Manage job categories for your organization</p>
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
            Add Category
          </button>
        </div>
      </div>

      {/* Categories Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-3">#</th>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Sort Order</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Created</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <Loader2 className="w-6 h-6 text-navy-400 animate-spin mx-auto" />
                    <p className="text-gray-400 mt-2 text-sm">Loading categories...</p>
                  </td>
                </tr>
              ) : categories.length === 0 && !inlineAdd ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <Tags className="w-10 h-10 text-gray-300 mx-auto" />
                    <p className="text-gray-400 mt-2">No categories found</p>
                    <button
                      onClick={() => setInlineAdd(true)}
                      className="mt-2 text-sm text-navy-600 hover:text-navy-800 cursor-pointer"
                    >
                      Add your first category
                    </button>
                  </td>
                </tr>
              ) : (
                <>
                  {categories.map((cat, index) => (
                    <tr key={cat.id} className="hover:bg-gray-50">
                      <td className="px-6 py-3 text-sm text-gray-500">{index + 1}</td>
                      <td className="px-6 py-3">
                        <span className="text-sm font-medium text-navy-900">{cat.name}</span>
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-500">{cat.sort_order}</td>
                      <td className="px-6 py-3 text-sm text-gray-500">
                        {cat.is_active ? 'Active' : 'Inactive'}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-500">
                        {new Date(cat.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEditModal(cat)}
                            className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(cat.id)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {/* Inline Add Row */}
                  {inlineAdd && (
                    <tr className="bg-blue-50/50">
                      <td className="px-6 py-3 text-sm text-gray-400">
                        <Tags className="w-4 h-4" />
                      </td>
                      <td className="px-6 py-2">
                        <input
                          type="text"
                          value={inlineForm.name}
                          onChange={(e) => {
                            setInlineForm((p) => ({ ...p, name: e.target.value }));
                          }}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
                          placeholder="Category name"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleInlineAdd();
                            if (e.key === 'Escape') setInlineAdd(false);
                          }}
                        />
                      </td>
                      <td className="px-6 py-2">
                        <input
                          type="number"
                          value={inlineForm.sort_order}
                          onChange={(e) => setInlineForm((p) => ({ ...p, sort_order: Number(e.target.value) }))}
                          className="w-16 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
                        />
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-400">Active</td>
                      <td className="px-6 py-3 text-sm text-gray-400">—</td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={handleInlineAdd}
                            className="p-1 rounded hover:bg-emerald-100 text-emerald-600 cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setInlineAdd(false)}
                            className="p-1 rounded hover:bg-red-100 text-red-600 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
        {!inlineAdd && categories.length > 0 && (
          <div className="px-6 py-3 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
            <span className="text-sm text-gray-500">{categories.length} categories</span>
            <button
              onClick={() => setInlineAdd(true)}
              className="text-sm text-navy-600 hover:text-navy-800 flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Quick Add
            </button>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'Edit Category' : 'Create Category'}
        size="sm"
      >
        <div className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => {
                setFormData((p) => ({ ...p, name: e.target.value }));
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 focus:border-navy-500 outline-none text-gray-900"
              placeholder="e.g., Engineering"
            />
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

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={(e) => setFormData((p) => ({ ...p, is_active: e.target.checked }))}
              className="w-4 h-4 text-navy-900 rounded border-gray-300 focus:ring-navy-500"
            />
            <span className="text-sm text-gray-700">Active</span>
          </label>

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
              {editingCategory ? 'Update' : 'Create'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Category"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete this category? Jobs using this category may be affected.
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
