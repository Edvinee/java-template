import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Card: React.FC<{ to: string; icon: string; title: string; desc: string }> = ({ to, icon, title, desc }) => (
  <Link to={to} className="flex flex-col gap-2 p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:border-primary-400 dark:hover:border-primary-500 hover:shadow-md transition-all group">
    <span className="text-4xl">{icon}</span>
    <h3 className="text-base font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{title}</h3>
    <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
  </Link>
);

const DashboardPage: React.FC = () => {
  const { isAuthenticated, isAdmin, isManager, isEmployee, user } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (isEmployee)       return <Navigate to="/my-payslips" replace />;

  const managerCards = [
    { to: '/employees',  icon: '👥', title: 'Employees',      desc: 'Create and manage employee records' },
    { to: '/payroll',    icon: '💰', title: 'Process Payroll', desc: 'Run payroll for a selected month' },
    { to: '/payslips',   icon: '📄', title: 'All Payslips',   desc: 'View all generated payslips' },
    { to: '/deductions', icon: '📊', title: 'Deductions',      desc: 'Configure deduction and allowance rates' },
  ];

  const adminCards = [
    { to: '/approvals',  icon: '✅', title: 'Approve Payroll', desc: 'Review and approve pending payslips' },
    { to: '/payslips',   icon: '📄', title: 'All Payslips',    desc: 'View all payslips across all employees' },
    { to: '/deductions', icon: '📊', title: 'Deductions',       desc: 'View deduction and allowance rates' },
    { to: '/employees',  icon: '👥', title: 'Employees',        desc: 'View employee records' },
  ];

  const cards = isManager ? managerCards : isAdmin ? adminCards : [];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome back, {user?.fullName}</h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400 text-sm">
          Role: <span className="font-semibold text-primary-600 dark:text-primary-400">{user?.role?.replace('ROLE_', '')}</span>
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c) => <Card key={c.to} {...c} />)}
      </div>
    </main>
  );
};

export default DashboardPage;
