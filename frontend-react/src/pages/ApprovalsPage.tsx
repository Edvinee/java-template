import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getAllPayslips, approvePayslip, Payslip } from '../api/payrollApi';
import LoadingSpinner from '../components/LoadingSpinner';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const ApprovalsPage: React.FC = () => {
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [loading, setLoading]   = useState(true);
  const [tab, setTab]           = useState<'PENDING' | 'ALL'>('PENDING');
  const [approving, setApproving] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    getAllPayslips()
      .then((r) => setPayslips(r.data))
      .catch(() => toast.error('Failed to load payslips'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleApprove = async (id: number, name: string) => {
    setApproving(id);
    try {
      await approvePayslip(id);
      toast.success(`Payslip for ${name} approved — salary credited`);
      load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? 'Approval failed');
    } finally { setApproving(null); }
  };

  const displayed = tab === 'PENDING' ? payslips.filter((p) => p.status === 'PENDING') : payslips;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">✅ Payroll Approvals</h1>

      <div className="flex gap-2 mb-6">
        {(['PENDING', 'ALL'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${tab === t ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}>
            {t === 'PENDING' ? 'Pending' : 'All Payslips'}
          </button>
        ))}
        <span className="ml-auto text-sm text-gray-500 dark:text-gray-400 self-center">
          {payslips.filter((p) => p.status === 'PENDING').length} pending approval
        </span>
      </div>

      {loading ? <LoadingSpinner text="Loading payslips…" /> : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
                  {['Employee', 'Code', 'Department', 'Period', 'Gross', 'Net Salary', 'Status', 'Action'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {displayed.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white whitespace-nowrap">{p.employeeName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">{p.employeeCode}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{p.department}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300 whitespace-nowrap">{MONTHS[p.month - 1]} {p.year}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300 whitespace-nowrap">{p.grossSalary.toLocaleString()} RWF</td>
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white whitespace-nowrap">{p.netSalary.toLocaleString()} RWF</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${p.status === 'PAID' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {p.status === 'PENDING' ? (
                        <button
                          disabled={approving === p.id}
                          onClick={() => handleApprove(p.id, p.employeeName)}
                          className="px-3 py-1 text-xs bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white rounded-lg font-semibold transition">
                          {approving === p.id ? '…' : 'Approve'}
                        </button>
                      ) : (
                        <span className="text-xs text-gray-400 dark:text-gray-500">Paid</span>
                      )}
                    </td>
                  </tr>
                ))}
                {displayed.length === 0 && (
                  <tr><td colSpan={8} className="text-center py-12 text-gray-400 dark:text-gray-500">
                    {tab === 'PENDING' ? 'No pending payslips.' : 'No payslips found.'}
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
};

export default ApprovalsPage;
