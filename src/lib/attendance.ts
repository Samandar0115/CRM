import { AttendanceStatus, type Shift } from "@prisma/client";

export interface ShiftLike {
  startTime: string; // "HH:mm"
  endTime: string;
  gracePeriodMinutes: number;
  overtimeAfterHours: number;
  isNightShift: boolean;
}

function parseHHmmToMinutes(s: string): number {
  const [h, m] = s.split(":").map(Number);
  return h * 60 + m;
}

export function evaluateClockIn(now: Date, shift: ShiftLike): {
  status: AttendanceStatus;
  minutesLate: number;
} {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const startMin = parseHHmmToMinutes(shift.startTime);
  const diff = nowMin - startMin;
  if (diff <= shift.gracePeriodMinutes) {
    return { status: AttendanceStatus.ON_TIME, minutesLate: Math.max(0, diff) };
  }
  return { status: AttendanceStatus.LATE, minutesLate: diff };
}

export function evaluateClockOut(
  clockIn: Date,
  clockOut: Date,
  shift: ShiftLike
): {
  status: AttendanceStatus;
  minutesEarly: number;
  workedMinutes: number;
  overtimeMinutes: number;
} {
  const workedMinutes = Math.max(0, Math.round((clockOut.getTime() - clockIn.getTime()) / 60000));
  const endMin = parseHHmmToMinutes(shift.endTime);
  const startMin = parseHHmmToMinutes(shift.startTime);
  const expectedMinutes = shift.isNightShift
    ? (endMin + 24 * 60 - startMin) % (24 * 60) || 24 * 60
    : endMin - startMin;
  const outMin = clockOut.getHours() * 60 + clockOut.getMinutes();
  const minutesEarly = Math.max(0, endMin - outMin);
  const overtimeMinutes = Math.max(0, workedMinutes - shift.overtimeAfterHours * 60);
  let status: AttendanceStatus = AttendanceStatus.ON_TIME;
  if (overtimeMinutes > 0) status = AttendanceStatus.OVERTIME;
  else if (minutesEarly > 0 && workedMinutes < expectedMinutes) status = AttendanceStatus.EARLY_DEPARTURE;
  return { status, minutesEarly, workedMinutes, overtimeMinutes };
}

export function toShiftLike(shift: Pick<Shift, "startTime" | "endTime" | "gracePeriodMinutes" | "overtimeAfterHours" | "isNightShift">): ShiftLike {
  return shift;
}
