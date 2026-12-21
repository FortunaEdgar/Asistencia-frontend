export interface Department {
  uuid: string;
  name: string;
  description: string | null;
  employeesCount: number;
  createdAt: string;
}

export interface DepartmentPayload {
  name: string;
  description?: string | null;
}
