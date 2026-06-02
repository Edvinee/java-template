import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getMyPayslips, downloadPayslip, Payslip } from '../api/payrollApi';
import LoadingSpinner from '../components/LoadingSpinner';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const MyPayslipsPage: React.FC = () => {
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [loading, setLoading]   = useState(true);
  const [downloading, setDownloading] = useState<number | null>(null);

  useEffect(() => {
    getMyPayslips()
      .then((r) => setPayslips(r.data))
      .catch(() => toast.error('Failed to load payslips'))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (p: Payslip) => {
    setDownloading(p.id);
    try {
      await downloadPayslip(p.id, `payslip-${p.employeeCode}-${p.month}-${p.year}.txt`);
      toast.success('Payslip downloaded');
    } catch {
      toast.error('Download failed');
    } finally { setDownloading(null); }
  };

  const pending = payslips.filter((p) => p.status === 'PENDING');

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">📄 My Payslips</h1>

      {!loading && pending.length > 0 && (
        <div className="mb-6 p-4 rounded-xl bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
          <p className="text-sm font-medium text-yellow-800 dark:text-yellow-400">
            ⏳ You have <strong>{pending.length}</strong> pending payslip{pending.length > 1 ? 's' : ''} awaiting approval.
          </p>
        </div>
      )}

      {loading ? <LoadingSpinner text="Loading payslips…" /> : (
        <div className="space-y-4">
          {payslips.length === 0 && (
            <div className="text-center py-16 text-gray-400 dark:text-gray-500">No payslips yet.</div>
          )}
          {payslips.map((p) => (
            <div key={p.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h2 className="text-base font-semibold text-gray-900 dark:text-white">{MONTHS[p.month - 1]} {p.year}</h2>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${p.status === 'PAID' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                      {p.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{p.position} · {p.department}</p>
                </div>
                <button
                  onClick={() => handleDownload(p)}
                  disabled={downloading === p.id}
                  className="px-4 py-1.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition">
                  {downloading === p.id ? 'Downloading…' : '⬇ Download'}
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Base Salary',       value: p.baseSalary,       color: 'text-gray-900 dark:text-white' },
                  { label: 'House Allowance',   value: p.houseAllowance,   color: 'text-blue-600 dark:text-blue-400' },
                  { label: 'Transport Allow.',  value: p.transportAllowance, color: 'text-blue-600 dark:text-blue-400' },
                  { label: 'Gross Salary',      value: p.grossSalary,      color: 'text-gray-900 dark:text-white font-bold' },
                  { label: 'Employee Tax (30%)',value: p.employeeTax,      color: 'text-red-500 dark:text-red-400' },
                  { label: 'Pension (6%)',       value: p.pension,          color: 'text-red-500 dark:text-red-400' },
                  { label: 'Medical Ins. (5%)', value: p.medicalInsurance, color: 'text-red-500 dark:text-red-400' },
                  { label: 'Others (5%)',        value: p.others,           color: 'text-red-500 dark:text-red-400' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{label}</p>
                    <p className={`text-sm font-semibold ${color}`}>{value.toLocaleString()} RWF</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">Total Deductions: <span className="text-red-500 font-semibold">{p.totalDeductions.toLocaleString()} RWF</span></span>
                <span className="text-base font-bold text-gray-900 dark:text-white">Net Salary: {p.netSalary.toLocaleString()} RWF</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default MyPayslipsPage;
