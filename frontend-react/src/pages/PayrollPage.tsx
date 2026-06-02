import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { processPayroll, getAllPayslips, Payslip } from '../api/payrollApi';
import LoadingSpinner from '../components/LoadingSpinner';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const statusBadge = (s: string) =>
  s === 'PAID'
    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
    : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';

const PayrollPage: React.FC = () => {
  const now = new Date();
  const [month, setMonth]       = useState(now.getMonth() + 1);
  const [year, setYear]         = useState(now.getFullYear());
  const [processing, setProcessing] = useState(false);
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [loading, setLoading]   = useState(true);
  const [filterMonth, setFilterMonth] = useState(0);
  const [filterYear, setFilterYear]   = useState(0);

  const loadPayslips = () => {
    setLoading(true);
    getAllPayslips()
      .then((r) => setPayslips(r.data))
      .catch(() => toast.error('Failed to load payslips'))
      .finally(() => setLoading(false));
  };

  useEffect(loadPayslips, []);

  const handleProcess = async (e: React.FormEvent) => {
    e.preventDefault(); setProcessing(true);
    try {
      const r = await processPayroll(month, year);
      if (r.data.length === 0) {
        toast.success('All employees already processed for this period');
      } else {
        toast.success(`${r.data.length} payslip(s) generated for ${MONTHS[month - 1]} ${year}`);
      }
      loadPayslips();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? 'Payroll processing failed');
    } finally { setProcessing(false); }
  };

  const displayed = payslips.filter((p) => {
    if (filterMonth && p.month !== filterMonth) return false;
    if (filterYear  && p.year  !== filterYear)  return false;
    return true;
  });

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">💰 Payroll Processing</h1>

      {/* Process form */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6 mb-8">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Run Payroll</h2>
        <form onSubmit={handleProcess} className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Month</label>
            <select value={month} onChange={(e) => setMonth(Number(e.target.value))}
              className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none">
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Year</label>
            <input type="number" value={year} min={2020} max={2100}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-28 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>
          <button type="submit" disabled={processing}
            className="px-5 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition">
            {processing ? 'Processing…' : 'Process Payroll'}
          </button>
        </form>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-end gap-4 mb-4">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white flex-1">All Payslips</h2>
        <select value={filterMonth} onChange={(e) => setFilterMonth(Number(e.target.value))}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm outline-none">
          <option value={0}>All Months</option>
          {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
        </select>
        <select value={filterYear} onChange={(e) => setFilterYear(Number(e.target.value))}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm outline-none">
          <option value={0}>All Years</option>
          {[2023, 2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {loading ? <LoadingSpinner text="Loading payslips…" /> : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
                  {['Employee', 'Code', 'Period', 'Gross Salary', 'Deductions', 'Net Salary', 'Status'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {displayed.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white whitespace-nowrap">{p.employeeName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">{p.employeeCode}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300 whitespace-nowrap">{MONTHS[p.month - 1]} {p.year}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300 whitespace-nowrap">{p.grossSalary.toLocaleString()} RWF</td>
                    <td className="px-4 py-3 text-red-600 dark:text-red-400 whitespace-nowrap">-{p.totalDeductions.toLocaleString()} RWF</td>
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white whitespace-nowrap">{p.netSalary.toLocaleString()} RWF</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${statusBadge(p.status)}`}>{p.status}</span>
                    </td>
                  </tr>
                ))}
                {displayed.length === 0 && (
                  <tr><td colSpan={7} className="text-center py-12 text-gray-400 dark:text-gray-500">No payslips found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
};

export default PayrollPage;
