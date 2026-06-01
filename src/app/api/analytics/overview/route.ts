import { NextResponse } from "next/server";
import { AttendanceStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { jsonError, requireSession } from "@/lib/rbac";
import { computeAttendanceScore, summarizeLogs } from "@/lib/scoring";

export async function GET() {
  try {
    const session = await requireSession();
    const start = new Date();
    start.setUTCDate(start.getUTCDate() - 30);

    const baseFilter =
      session.role === Role.EMPLOYEE
        ? { userId: session.sub }
        : { user: { companyId: session.companyId } };

    const [logs, branches, users, openToday] = await Promise.all([
      prisma.attendanceLog.findMany({
        where: { ...baseFilter, clockIn: { gte: start } },
        select: { status: true, minutesLate: true, workedMinutes: true, overtimeMinutes: true },
      }),
      session.role === Role.EMPLOYEE
        ? Promise.resolve(0)
        : prisma.branch.count({ where: { companyId: session.companyId, active: true } }),
      session.role === Role.EMPLOYEE
        ? Promise.resolve(1)
        : prisma.user.count({ where: { companyId: session.companyId, status: "ACTIVE" } }),
      prisma.attendanceLog.count({
        where: { ...baseFilter, clockOut: null },
      }),
    ]);

    const summary = summarizeLogs(logs.map((l) => l.status));
    const score = computeAttendanceScore(summary);
    const totalMinutes = logs.reduce((s, l) => s + l.workedMinutes, 0);
    const overtimeMinutes = logs.reduce((s, l) => s + l.overtimeMinutes, 0);
    const lateMinutes = logs.reduce((s, l) => s + l.minutesLate, 0);

    return NextResponse.json({
      score,
      summary,
      branches,
      users,
      openSessions: openToday,
      totalsLast30d: { totalMinutes, overtimeMinutes, lateMinutes },
      statusBreakdown: Object.values(AttendanceStatus).map((s) => ({
        status: s,
        count: logs.filter((l) => l.status === s).length,
      })),
    });
  } catch (err) {
    return jsonError(err);
  }
}
