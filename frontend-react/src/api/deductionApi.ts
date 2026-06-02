import api from './axiosInstance';

export interface Deduction {
  id: number;
  name: string;
  percentage: number;
  deductionType: 'DEDUCTION' | 'ALLOWANCE';
  createdAt: string;
}

export interface DeductionRequest {
  name: string;
  percentage: number;
  deductionType: string;
}

export const getDeductions   = ()                         => api.get<Deduction[]>('/deductions');
export const createDeduction = (d: DeductionRequest)      => api.post<Deduction>('/deductions', d);
export const updateDeduction = (id: number, d: DeductionRequest) => api.put<Deduction>(`/deductions/${id}`, d);
export const deleteDeduction = (id: number)               => api.delete(`/deductions/${id}`);
