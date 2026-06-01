export type {
  Role,
  UserStatus,
  AttendanceStatus,
  PayrollStatus,
  SubscriptionTier,
  User,
  Branch,
  Shift,
  Schedule,
  AttendanceLog,
  PayrollReport,
  Company,
  Region,
  Department,
  Position,
} from "@prisma/client";

export interface ApiError {
  error: string;
  details?: unknown;
}

export interface ClockInRequest {
  latitude: number;
  longitude: number;
  branchId: string;
  faceScore?: number;
}

export interface AttendanceSummary {
  date: string;
  status: string;
  clockIn: string | null;
  clockOut: string | null;
  workedMinutes: number;
  minutesLate: number;
}
