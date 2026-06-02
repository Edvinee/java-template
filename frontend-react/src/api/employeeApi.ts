import api from './axiosInstance';

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  district: string;
  mobile: string;
  dateOfBirth: string;
  employeeId: string;
  department: string;
  position: string;
  baseSalary: number;
  status: 'ACTIVE' | 'INACTIVE';
  joiningDate: string;
  createdAt: string;
}

export interface EmployeeRequest {
  firstName: string;
  lastName: string;
  email: string;
  district: string;
  mobile: string;
  dateOfBirth: string;
  employeeId: string;
  department: string;
  position: string;
  baseSalary: number;
  joiningDate: string;
  password?: string;
}

export const getEmployees   = ()                          => api.get<Employee[]>('/employees');
export const getEmployee    = (id: number)                => api.get<Employee>(`/employees/${id}`);
export const getMyProfile   = ()                          => api.get<Employee>('/employees/me');
export const createEmployee = (d: EmployeeRequest)        => api.post<Employee>('/employees', d);
export const updateEmployee = (id: number, d: Partial<EmployeeRequest>) => api.put<Employee>(`/employees/${id}`, d);
export const deleteEmployee = (id: number)                => api.delete(`/employees/${id}`);
export const setStatus      = (id: number, status: string) => api.patch<Employee>(`/employees/${id}/status?status=${status}`);
