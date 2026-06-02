import api from './axiosInstance';

export interface Payslip {
  id: number;
  employeeId: number;
  employeeName: string;
  employeeCode: string;
  department: string;
  position: string;
  month: number;
  year: number;
  baseSalary: number;
  houseAllowance: number;
  transportAllowance: number;
  grossSalary: number;
  employeeTax: number;
  pension: number;
  medicalInsurance: number;
  others: number;
  totalDeductions: number;
  netSalary: number;
  status: 'PENDING' | 'PAID';
  createdAt: string;
}

export interface Message {
  id: number;
  employeeId: number;
  employeeName: string;
  message: string;
  month: number;
  year: number;
  createdAt: string;
}

export const processPayroll  = (month: number, year: number) => api.post<Payslip[]>('/payroll/process', { month, year });
export const approvePayslip  = (id: number)                  => api.put<Payslip>(`/payroll/${id}/approve`);
export const getAllPayslips   = ()                            => api.get<Payslip[]>('/payroll');
export const getMyPayslips   = ()                            => api.get<Payslip[]>('/payroll/mine');
export const getMyPending    = ()                            => api.get<Payslip[]>('/payroll/mine/pending');
export const getMyMessages   = ()                            => api.get<Message[]>('/payroll/messages/mine');

export const downloadPayslip = async (id: number, fileName: string) => {
  const res = await api.get(`/payroll/${id}/download`, { responseType: 'blob' });
  const url = URL.createObjectURL(new Blob([res.data], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url; a.download = fileName; a.click();
  URL.revokeObjectURL(url);
};
