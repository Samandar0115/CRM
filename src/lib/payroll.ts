import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

export interface PayrollComputation {
  baseEarned: number;
  overtimePay: number;
  deductions: number;
  finalPayout: number;
  totalWorkedMinutes: number;
  totalOvertimeMinutes: number;
  totalLateMinutes: number;
}

export async function computePayrollForUser(
  userId: string,
  periodStart: Date,
  periodEnd: Date
): Promise<PayrollComputation> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { position: true, company: { include: { penaltyRules: true } } },
  });

  const baseHourly = Number(user.position?.baseHourly ?? 0);

  const logs = await prisma.attendanceLog.findMany({
    where: {
      userId,
      clockIn: { gte: periodStart, lte: periodEnd },
      clockOut: { not: null },
    },
  });

  let totalWorkedMinutes = 0;
  let totalOvertimeMinutes = 0;
  let totalLateMinutes = 0;
  let deductions = 0;

  const rules = [...user.company.penaltyRules].sort((a, b) => b.minMinutesLate - a.minMinutesLate);

  for (const log of logs) {
    totalWorkedMinutes += log.workedMinutes;
    totalOvertimeMinutes += log.overtimeMinutes;
    totalLateMinutes += log.minutesLate;
    const applicable = rules.find((r) => log.minutesLate >= r.minMinutesLate);
    if (applicable) deductions += Number(applicable.deductionAmount);
  }

  const regularMinutes = Math.max(0, totalWorkedMinutes - totalOvertimeMinutes);
  const baseEarned = round2((regularMinutes / 60) * baseHourly);
  const overtimePay = round2((totalOvertimeMinutes / 60) * baseHourly * 1.5);
  const finalPayout = round2(baseEarned + overtimePay - deductions);

  return {
    baseEarned,
    overtimePay,
    deductions: round2(deductions),
    finalPayout,
    totalWorkedMinutes,
    totalOvertimeMinutes,
    totalLateMinutes,
  };
}

export async function generatePayrollReport(userId: string, periodStart: Date, periodEnd: Date) {
  const comp = await computePayrollForUser(userId, periodStart, periodEnd);
  const month = `${periodStart.getUTCFullYear()}-${String(periodStart.getUTCMonth() + 1).padStart(2, "0")}`;
  return prisma.payrollReport.upsert({
    where: { userId_month: { userId, month } },
    create: {
      userId,
      month,
      periodStart,
      periodEnd,
      baseEarned: new Prisma.Decimal(comp.baseEarned),
      overtimePay: new Prisma.Decimal(comp.overtimePay),
      deductions: new Prisma.Decimal(comp.deductions),
      finalPayout: new Prisma.Decimal(comp.finalPayout),
    },
    update: {
      periodStart,
      periodEnd,
      baseEarned: new Prisma.Decimal(comp.baseEarned),
      overtimePay: new Prisma.Decimal(comp.overtimePay),
      deductions: new Prisma.Decimal(comp.deductions),
      finalPayout: new Prisma.Decimal(comp.finalPayout),
    },
  });
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}
