export type AttendanceStatus = "Presente" | "Tarde";

export interface Attendance {
  uuid: string;
  employeeUuid: string;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  date: string;
  checkIn: string;
  checkOut: string | null;
  status: AttendanceStatus;
  hoursWorked: number | null;
  notes: string | null;
}

export interface AttendancePayload {
  employeeUuid: string;
  date: string;
  checkIn: string;
  checkOut?: string | null;
  notes?: string | null;
}
