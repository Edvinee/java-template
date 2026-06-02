import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import EmployeesPage from './pages/EmployeesPage';
import PayrollPage from './pages/PayrollPage';
import ApprovalsPage from './pages/ApprovalsPage';
import DeductionsPage from './pages/DeductionsPage';
import AllPayslipsPage from './pages/AllPayslipsPage';
import MyProfilePage from './pages/MyProfilePage';
import MyPayslipsPage from './pages/MyPayslipsPage';
import MyMessagesPage from './pages/MyMessagesPage';

const App: React.FC = () => (
  <ThemeProvider>
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
          <Navbar />
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />

            {/* Manager routes */}
            <Route path="/employees"  element={<ProtectedRoute><EmployeesPage /></ProtectedRoute>} />
            <Route path="/payroll"    element={<ProtectedRoute><PayrollPage /></ProtectedRoute>} />

            {/* Admin routes */}
            <Route path="/approvals"  element={<ProtectedRoute><ApprovalsPage /></ProtectedRoute>} />

            {/* Shared: Manager + Admin */}
            <Route path="/deductions" element={<ProtectedRoute><DeductionsPage /></ProtectedRoute>} />
            <Route path="/payslips"   element={<ProtectedRoute><AllPayslipsPage /></ProtectedRoute>} />

            {/* Employee routes */}
            <Route path="/my-profile"  element={<ProtectedRoute><MyProfilePage /></ProtectedRoute>} />
            <Route path="/my-payslips" element={<ProtectedRoute><MyPayslipsPage /></ProtectedRoute>} />
            <Route path="/my-messages" element={<ProtectedRoute><MyMessagesPage /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <Toaster
          position="top-right"
          toastOptions={{
            className: 'dark:bg-gray-800 dark:text-white',
            duration: 3500,
            style: { borderRadius: '10px', fontSize: '14px' },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  </ThemeProvider>
);

export default App;
