import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getAllPayslips, downloadPayslip, Payslip } from '../api/payrollApi';
import LoadingSpinner from '../components/LoadingSpinner';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const AllPayslipsPage: React.FC = () => {
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [loading, setLoading]   = useState(true);
  const [downloading, setDownloading] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    getAllPayslips()
      .then((r) => setPayslips(r.data))
      .catch(() => toast.error('Failed to load payslips'))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (p: Payslip) => {
    setDownloading(p.id);
    try {
      await downloadPayslip(p.id, `payslip-${p.employeeCode}-${p.month}-${p.year}.txt`);
    } catch { toast.error('Download failed'); }
    finally { setDownloading(null); }
  };

  const displayed = filterStatus ? payslips.filter((p) => p.status === filterStatus) : payslips;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">📄 All Payslips</h1>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm outline-none">
          <option value="">All Status</option>
          <option value="PENDING">Pending</option>
          <option value="PAID">Paid</option>
        </select>
      </div>

      {loading ? <LoadingSpinner text="Loading…" /> : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
                  {['Employee', 'Code', 'Period', 'Base', 'Gross', 'Deductions', 'Net Salary', 'Status', 'Download'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {displayed.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white whitespace-nowrap">{p.employeeName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{p.employeeCode}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300 whitespace-nowrap">{MONTHS[p.month - 1]} {p.year}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400 whitespace-nowrap">{p.baseSalary.toLocaleString()}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300 whitespace-nowrap">{p.grossSalary.toLocaleString()}</td>
                    <td className="px-4 py-3 text-red-500 dark:text-red-400 whitespace-nowrap">-{p.totalDeductions.toLocaleString()}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white whitespace-nowrap">{p.netSalary.toLocaleString()} RWF</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${p.status === 'PAID' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        disabled={downloading === p.id}
                        onClick={() => handleDownload(p)}
                        className="px-2 py-1 text-xs bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-md hover:bg-primary-200 transition disabled:opacity-60">
                        {downloading === p.id ? '…' : '⬇'}
                      </button>
                    </td>
                  </tr>
                ))}
                {displayed.length === 0 && (
                  <tr><td colSpan={9} className="text-center py-12 text-gray-400 dark:text-gray-500">No payslips found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
};

export default AllPayslipsPage;
