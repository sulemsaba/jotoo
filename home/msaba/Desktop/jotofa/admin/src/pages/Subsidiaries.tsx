import { useState, useEffect } from 'react';
import { subsidiariesApi } from '../api/client';
import type { Subsidiary, SubsidiaryFormData, SubsidiaryStat } from '../types';
import toast from 'react-hot-toast';

const defaultForm: SubsidiaryFormData = {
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
  const [items, setItems] = useState<Subsidiary[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<SubsidiaryFormData>(defaultForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setItems(await subsidiariesApi.list());
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(defaultForm);
    setShowForm(true);
  };

  const openEdit = (item: Subsidiary) => {
    setEditingId(item.id);
    setForm({
      key: item.key || '',
      label: item.label || '',
      name: item.name || '',
      tagline: item.tagline || '',
      logo: item.logo || '',
      hero_image: item.hero_image || '',
      is_active: item.is_active ?? true,
      sort_order: item.sort_order ?? 0,
      stats: item.stats || [],
    });
    setShowForm(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editingId) {
        await subsidiariesApi.update(editingId, form);
        toast.success('Updated');
      } else {
        await subsidiariesApi.create(form);
        toast.success('Created');
      }
      setShowForm(false);
      load();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this subsidiary?')) return;
    try {
      await subsidiariesApi.delete(id);
      toast.success('Deleted');
      load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (loading) return <div className="flex h-40 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-jotofa-navy border-t-transparent"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div></div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 rounded bg-jotofa-navy px-4 py-2 text-sm font-medium text-white hover:bg-opacity-90 cursor-pointer">
          <svg className="fill-current" width="16" height="16" viewBox="0 0 16 16"><path d="M15 7H9V1c0-.6-.4-1-1-1S7 .4 7 1v6H1c-.6 0-1 .4-1 1s.4 1 1 1h6v6c0 .6.4 1 1 1s1-.4 1-1V9h6c.6 0 1-.4 1-1s-.4-1-1-1z"/></svg>
          Add Subsidiary
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark max-h-[90vh] overflow-y-auto">
            <div className="border-b border-stroke px-6 py-4 dark:border-strokedark flex items-center justify-between">
              <h3 className="text-xl font-semibold text-black dark:text-white">{editingId ? 'Edit' : 'New'} Subsidiary</h3>
              <button onClick={() => setShowForm(false)} className="text-body hover:text-black dark:text-bodydark cursor-pointer text-2xl">&times;</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="mb-2.5 block text-sm font-medium text-black dark:text-white">Key</label><input value={form.key} onChange={(e) => setForm({...form, key: e.target.value})} className="w-full rounded border border-stroke bg-transparent py-3 px-5 text-sm outline-none focus:border-jotofa-navy dark:border-form-strokedark dark:bg-form-input dark:text-white" /></div>
                <div><label className="mb-2.5 block text-sm font-medium text-black dark:text-white">Label</label><input value={form.label} onChange={(e) => setForm({...form, label: e.target.value})} className="w-full rounded border border-stroke bg-transparent py-3 px-5 text-sm outline-none focus:border-jotofa-navy dark:border-form-strokedark dark:bg-form-input dark:text-white" /></div>
                <div className="col-span-2"><label className="mb-2.5 block text-sm font-medium text-black dark:text-white">Name</label><input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full rounded border border-stroke bg-transparent py-3 px-5 text-sm outline-none focus:border-jotofa-navy dark:border-form-strokedark dark:bg-form-input dark:text-white" /></div>
                <div className="col-span-2"><label className="mb-2.5 block text-sm font-medium text-black dark:text-white">Tagline</label><input value={form.tagline} onChange={(e) => setForm({...form, tagline: e.target.value})} className="w-full rounded border border-stroke bg-transparent py-3 px-5 text-sm outline-none focus:border-jotofa-navy dark:border-form-strokedark dark:bg-form-input dark:text-white" /></div>
                <div><label className="mb-2.5 block text-sm font-medium text-black dark:text-white">Sort Order</label><input type="number" value={form.sort_order} onChange={(e) => setForm({...form, sort_order: parseInt(e.target.value) || 0})} className="w-full rounded border border-stroke bg-transparent py-3 px-5 text-sm outline-none focus:border-jotofa-navy dark:border-form-strokedark dark:bg-form-input dark:text-white" /></div>
                <div className="flex items-end pb-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({...form, is_active: e.target.checked})} className="w-5 h-5 rounded border-stroke" />
                    <span className="text-sm font-medium text-black dark:text-white">Active</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-stroke px-6 py-4 dark:border-strokedark">
              <button onClick={() => setShowForm(false)} className="rounded border border-stroke px-5 py-2 text-sm font-medium text-black hover:bg-gray-2 dark:border-strokedark dark:text-white dark:hover:bg-meta-4 cursor-pointer">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="rounded bg-jotofa-navy px-5 py-2 text-sm font-medium text-white hover:bg-opacity-90 disabled:opacity-50 cursor-pointer">{saving ? 'Saving...' : editingId ? 'Update' : 'Create'}</button>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-2.5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5">
        <h4 className="mb-6 text-xl font-semibold text-black dark:text-white">All Subsidiaries ({items.length})</h4>
        <div className="flex flex-col">
          <div className="grid grid-cols-5 rounded-sm bg-gray-2 dark:bg-meta-4">
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Key</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Name</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Label</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Status</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Actions</h5></div>
          </div>
          {items.length === 0 ? (
            <div className="py-10 text-center text-body dark:text-bodydark text-sm">No subsidiaries</div>
          ) : (
            items.map((item, key) => (
              <div key={item.id} className={`grid grid-cols-5 items-center ${key === items.length - 1 ? '' : 'border-b border-stroke dark:border-strokedark'}`}>
                <div className="p-2.5 xl:p-5"><p className="text-sm font-mono text-black dark:text-white">{item.key}</p></div>
                <div className="p-2.5 xl:p-5"><p className="text-sm font-medium text-black dark:text-white">{item.name}</p></div>
                <div className="p-2.5 xl:p-5"><p className="text-sm text-black dark:text-white">{item.label}</p></div>
                <div className="p-2.5 xl:p-5">
                  <span className={`inline-flex rounded px-2 py-1 text-xs font-medium ${item.is_active ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                    {item.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="p-2.5 xl:p-5 flex gap-2">
                  <button onClick={() => openEdit(item)} className="text-jotofa-navy hover:text-jotofa-gold dark:text-bodydark dark:hover:text-jotofa-gold cursor-pointer" title="Edit">
                    <svg className="fill-current" width="16" height="16" viewBox="0 0 16 16"><path d="M13.5.5l2 2L5 13l-3 1 1-3L13.5.5z"/></svg>
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="text-meta-1 hover:text-red-700 cursor-pointer" title="Delete">
                    <svg className="fill-current" width="16" height="16" viewBox="0 0 16 16"><path d="M2 4h12v12H2V4zm3-3h6v2H5V1z"/></svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
