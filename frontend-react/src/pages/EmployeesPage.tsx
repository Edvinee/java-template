import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getEmployees, createEmployee, updateEmployee, deleteEmployee, setStatus, Employee, EmployeeRequest } from '../api/employeeApi';
import LoadingSpinner from '../components/LoadingSpinner';

const EMPTY: EmployeeRequest = {
  firstName: '', lastName: '', email: '', district: '', mobile: '',
  dateOfBirth: '', employeeId: '', department: '', position: '',
  baseSalary: 0, joiningDate: '', password: '',
};

const statusBadge = (s: string) =>
  s === 'ACTIVE'
    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
    : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';

const EmployeesPage: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [editing, setEditing]     = useState<Employee | null>(null);
  const [form, setForm]           = useState<EmployeeRequest>(EMPTY);
  const [saving, setSaving]       = useState(false);

  const load = () => {
    setLoading(true);
    getEmployees()
      .then((r) => setEmployees(r.data))
      .catch(() => toast.error('Failed to load employees'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setShowForm(true); };
  const openEdit   = (e: Employee) => {
    setEditing(e);
    setForm({
      firstName: e.firstName, lastName: e.lastName, email: e.email,
      district: e.district, mobile: e.mobile, dateOfBirth: e.dateOfBirth,
      employeeId: e.employeeId, department: e.department, position: e.position,
      baseSalary: e.baseSalary, joiningDate: e.joiningDate,
    });
    setShowForm(true);
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault(); setSaving(true);
    try {
      if (editing) {
        await updateEmployee(editing.id, form);
        toast.success('Employee updated');
      } else {
        await createEmployee(form);
        toast.success('Employee created');
      }
      setShowForm(false); load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? 'Operation failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (e: Employee) => {
    if (!confirm(`Delete ${e.firstName} ${e.lastName}?`)) return;
    try { await deleteEmployee(e.id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const toggleStatus = async (e: Employee) => {
    const next = e.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try { await setStatus(e.id, next); toast.success(`Status set to ${next}`); load(); }
    catch { toast.error('Status update failed'); }
  };

  const set = (k: keyof EmployeeRequest, v: string | number) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">👥 Employees</h1>
        <button onClick={openCreate} className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-lg transition">
          + New Employee
        </button>
      </div>

      {showForm && (
        <div className="mb-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {editing ? 'Edit Employee' : 'Create Employee'}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'First Name',   key: 'firstName',   type: 'text' },
              { label: 'Last Name',    key: 'lastName',    type: 'text' },
              { label: 'Email',        key: 'email',       type: 'email' },
              { label: 'District',     key: 'district',    type: 'text' },
              { label: 'Mobile',       key: 'mobile',      type: 'text' },
              { label: 'Date of Birth',key: 'dateOfBirth', type: 'date' },
              { label: 'Employee Code',key: 'employeeId',  type: 'text' },
              { label: 'Department',   key: 'department',  type: 'text' },
              { label: 'Position',     key: 'position',    type: 'text' },
              { label: 'Joining Date', key: 'joiningDate', type: 'date' },
            ].map(({ label, key, type }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</label>
                <input
                  type={type} required
                  value={String(form[key as keyof EmployeeRequest] ?? '')}
                  onChange={(e) => set(key as keyof EmployeeRequest, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none transition"
                />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Base Salary (RWF)</label>
              <input
                type="number" required min={1}
                value={form.baseSalary}
                onChange={(e) => set('baseSalary', Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none transition"
              />
            </div>
            {!editing && (
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Password</label>
                <input
                  type="password"
                  value={form.password ?? ''}
                  onChange={(e) => set('password', e.target.value)}
                  placeholder="Default: Password@1"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none transition"
                />
              </div>
            )}
            <div className="sm:col-span-2 lg:col-span-3 flex gap-3 pt-2">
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

      {loading ? <LoadingSpinner text="Loading employees…" /> : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
                  {['Code', 'Name', 'Email', 'Department', 'Position', 'Base Salary', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {employees.map((e) => (
                  <tr key={e.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-600 dark:text-gray-400">{e.employeeId}</td>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white whitespace-nowrap">{e.firstName} {e.lastName}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{e.email}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{e.department}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{e.position}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300 whitespace-nowrap">{e.baseSalary.toLocaleString()} RWF</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${statusBadge(e.status)}`}>{e.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(e)} className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-md hover:bg-blue-200 dark:hover:bg-blue-900/50 transition">Edit</button>
                        <button onClick={() => toggleStatus(e)} className="px-2 py-1 text-xs bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-md hover:bg-yellow-200 transition">
                          {e.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        </button>
                        <button onClick={() => handleDelete(e)} className="px-2 py-1 text-xs bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-md hover:bg-red-200 transition">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {employees.length === 0 && (
                  <tr><td colSpan={8} className="text-center py-12 text-gray-400 dark:text-gray-500">No employees found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
};

export default EmployeesPage;
