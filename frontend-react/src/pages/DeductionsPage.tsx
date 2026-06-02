import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getDeductions, createDeduction, updateDeduction, deleteDeduction, Deduction, DeductionRequest } from '../api/deductionApi';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const EMPTY: DeductionRequest = { name: '', percentage: 0, deductionType: 'DEDUCTION' };

const typeBadge = (t: string) =>
  t === 'ALLOWANCE'
    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
    : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400';

const DeductionsPage: React.FC = () => {
  const { isAdmin, isManager } = useAuth();
  const canEdit = isAdmin || isManager;

  const [deductions, setDeductions] = useState<Deduction[]>([]);
  const [loading, setLoading]       = useState(true);
  const [showForm, setShowForm]     = useState(false);
  const [editing, setEditing]       = useState<Deduction | null>(null);
  const [form, setForm]             = useState<DeductionRequest>(EMPTY);
  const [saving, setSaving]         = useState(false);

  const load = () => {
    setLoading(true);
    getDeductions()
      .then((r) => setDeductions(r.data))
      .catch(() => toast.error('Failed to load deductions'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setShowForm(true); };
  const openEdit   = (d: Deduction) => {
    setEditing(d);
    setForm({ name: d.name, percentage: d.percentage, deductionType: d.deductionType });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await updateDeduction(editing.id, form); toast.success('Deduction updated'); }
      else         { await createDeduction(form);              toast.success('Deduction created'); }
      setShowForm(false); load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? 'Operation failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (d: Deduction) => {
    if (!confirm(`Delete "${d.name}"?`)) return;
    try { await deleteDeduction(d.id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">📊 Deductions & Allowances</h1>
        {canEdit && (
          <button onClick={openCreate} className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-lg transition">
            + Add
          </button>
        )}
      </div>

      {showForm && canEdit && (
        <div className="mb-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">{editing ? 'Edit' : 'New'} Deduction / Allowance</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Name</label>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. EMPLOYEE_TAX"
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Percentage (%)</label>
              <input type="number" required min={0} max={100} step={0.01} value={form.percentage}
                onChange={(e) => setForm({ ...form, percentage: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Type</label>
              <select value={form.deductionType} onChange={(e) => setForm({ ...form, deductionType: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none">
                <option value="DEDUCTION">DEDUCTION</option>
                <option value="ALLOWANCE">ALLOWANCE</option>
              </select>
            </div>
            <div className="sm:col-span-3 flex gap-3">
              <button type="submit" disabled={saving}
                className="px-5 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition">
                {saving ? 'Saving…' : editing ? 'Update' : 'Create'}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="px-5 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg transition">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? <LoadingSpinner text="Loading…" /> : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
                {['Name', 'Percentage', 'Type', ...(canEdit ? ['Actions'] : [])].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {deductions.map((d) => (
                <tr key={d.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors">
                  <td className="px-5 py-4 font-medium text-gray-900 dark:text-white font-mono text-xs">{d.name}</td>
                  <td className="px-5 py-4 text-gray-700 dark:text-gray-300 font-semibold">{d.percentage}%</td>
                  <td className="px-5 py-4">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${typeBadge(d.deductionType)}`}>{d.deductionType}</span>
                  </td>
                  {canEdit && (
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(d)} className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-md hover:bg-blue-200 transition">Edit</button>
                        <button onClick={() => handleDelete(d)} className="px-2 py-1 text-xs bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-md hover:bg-red-200 transition">Delete</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {deductions.length === 0 && (
                <tr><td colSpan={canEdit ? 4 : 3} className="text-center py-12 text-gray-400 dark:text-gray-500">No deductions configured.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};

export default DeductionsPage;
