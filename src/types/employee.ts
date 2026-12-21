export interface Employee {
  uuid: string;
  code: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string | null;
  position: string;
  hireDate: string;
  isActive: boolean;
  departmentUuid: string;
  departmentName: string;
}

export interface EmployeePayload {
  code: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  position: string;
  hireDate: string;
  isActive: boolean;
  departmentUuid: string;
}
