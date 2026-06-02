import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import appConfig from '../config/appConfig';

const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, isManager, isEmployee, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const lc = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${isActive ? 'text-primary-400' : 'text-gray-300 hover:text-white'}`;

  const managerLinks = [
    { to: '/employees',  label: 'Employees' },
    { to: '/payroll',    label: 'Process Payroll' },
    { to: '/payslips',   label: 'Payslips' },
    { to: '/deductions', label: 'Deductions' },
  ];
  const adminLinks = [
    { to: '/approvals',  label: 'Approvals' },
    { to: '/payslips',   label: 'All Payslips' },
    { to: '/deductions', label: 'Deductions' },
    { to: '/employees',  label: 'Employees' },
  ];
  const employeeLinks = [
    { to: '/my-profile',  label: 'My Profile' },
    { to: '/my-payslips', label: 'My Payslips' },
    { to: '/my-messages', label: 'Notifications' },
  ];

  const links = isManager ? managerLinks : isAdmin ? adminLinks : isEmployee ? employeeLinks : [];

  return (
    <nav className="sticky top-0 z-50 bg-gray-900 dark:bg-gray-950 border-b border-gray-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl">🏛️</span>
            <span className="font-bold text-white text-lg">{appConfig.appName}</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {isAuthenticated && links.map(({ to, label }) => (
              <NavLink key={to} to={to} className={lc}>{label}</NavLink>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <button onClick={toggle} className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm text-white font-medium">{user?.fullName}</p>
                  <p className="text-xs text-gray-400">{user?.role?.replace('ROLE_', '')}</p>
                </div>
                <button onClick={logout} className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition">
                  Logout
                </button>
              </div>
            ) : (
              <Link to="/login" className="px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium transition">Login</Link>
            )}
          </div>

          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 text-gray-400 hover:text-white">
            <div className="w-5 space-y-1">
              <span className="block h-0.5 bg-current" />
              <span className="block h-0.5 bg-current" />
              <span className="block h-0.5 bg-current" />
            </div>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-gray-900 border-t border-gray-800 px-4 py-3 space-y-2">
          {links.map(({ to, label }) => (
            <NavLink key={to} to={to} className={lc} onClick={() => setMenuOpen(false)}>{label}</NavLink>
          ))}
          {isAuthenticated && (
            <button onClick={() => { logout(); setMenuOpen(false); }} className="block w-full text-left text-sm text-red-400 hover:text-red-300 py-1">Logout</button>
          )}
          {!isAuthenticated && (
            <NavLink to="/login" className={lc} onClick={() => setMenuOpen(false)}>Login</NavLink>
          )}
          <button onClick={toggle} className="text-sm text-gray-400 hover:text-white py-1">
            {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
