import { AttendanceStatus } from "@prisma/client";

export interface ScoringInput {
  totalDays: number;
  onTimeDays: number;
  lateDays: number;
  absentDays: number;
  earlyDepartureDays: number;
  overtimeDays: number;
}

export function computeAttendanceScore(input: ScoringInput): number {
  if (input.totalDays === 0) return 0;
  const presentRatio = (input.totalDays - input.absentDays) / input.totalDays;
  const punctualityRatio = input.onTimeDays / Math.max(1, input.totalDays - input.absentDays);
  const penalty = (input.lateDays * 1 + input.earlyDepartureDays * 0.5) / input.totalDays;
  const bonus = (input.overtimeDays * 0.25) / input.totalDays;
  const raw = presentRatio * 60 + punctualityRatio * 40 - penalty * 10 + bonus * 5;
  return Math.max(0, Math.min(100, Math.round(raw * 10) / 10));
}

export function summarizeLogs(statuses: AttendanceStatus[]): ScoringInput {
  const totals: ScoringInput = {
    totalDays: statuses.length,
    onTimeDays: 0,
    lateDays: 0,
    absentDays: 0,
    earlyDepartureDays: 0,
    overtimeDays: 0,
  };
  for (const s of statuses) {
    if (s === AttendanceStatus.ON_TIME) totals.onTimeDays++;
    else if (s === AttendanceStatus.LATE) totals.lateDays++;
    else if (s === AttendanceStatus.ABSENT) totals.absentDays++;
    else if (s === AttendanceStatus.EARLY_DEPARTURE) totals.earlyDepartureDays++;
    else if (s === AttendanceStatus.OVERTIME) totals.overtimeDays++;
  }
  return totals;
}
