import { redirect } from "next/navigation";
import { Activity, Building2, Clock, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { StatCard } from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AttendanceBadge } from "@/components/attendance-badge";
import { formatTime, formatDate, minutesToHHMM } from "@/lib/utils";
import { computeAttendanceScore, summarizeLogs } from "@/lib/scoring";
import { Role } from "@prisma/client";

export default async function OverviewPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 30);

  const baseFilter =
    session.role === Role.EMPLOYEE
      ? { userId: session.sub }
      : { user: { companyId: session.companyId } };

  const [logs, branches, users, openCount, latest] = await Promise.all([
    prisma.attendanceLog.findMany({
      where: { ...baseFilter, clockIn: { gte: since } },
      select: { status: true, minutesLate: true, overtimeMinutes: true, workedMinutes: true },
    }),
    session.role === Role.EMPLOYEE
      ? 0
      : prisma.branch.count({ where: { companyId: session.companyId, active: true } }),
    session.role === Role.EMPLOYEE
      ? 1
      : prisma.user.count({ where: { companyId: session.companyId, status: "ACTIVE" } }),
    prisma.attendanceLog.count({ where: { ...baseFilter, clockOut: null } }),
    prisma.attendanceLog.findMany({
      where: baseFilter,
      orderBy: { clockIn: "desc" },
      take: 10,
      include: {
        user: { select: { fullName: true, email: true } },
        branch: { select: { name: true, code: true } },
      },
    }),
  ]);

  const summary = summarizeLogs(logs.map((l) => l.status));
  const score = computeAttendanceScore(summary);
  const totalWorked = logs.reduce((s, l) => s + l.workedMinutes, 0);
  const totalLate = logs.reduce((s, l) => s + l.minutesLate, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
        <p className="text-sm text-muted-foreground">Last 30 days · {summary.totalDays} attendance records</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Attendance Score"
          value={`${score.toFixed(1)}`}
          hint="out of 100"
          icon={Activity}
          tone={score >= 80 ? "success" : score >= 60 ? "warning" : "destructive"}
        />
        {session.role !== Role.EMPLOYEE && (
          <>
            <StatCard label="Active Branches" value={branches} icon={Building2} />
            <StatCard label="Active Users" value={users} icon={Users} />
          </>
        )}
        <StatCard label="Open Sessions" value={openCount} icon={Clock} />
        {session.role === Role.EMPLOYEE && (
          <StatCard label="Worked (30d)" value={minutesToHHMM(totalWorked)} icon={Clock} />
        )}
        {session.role === Role.EMPLOYEE && (
          <StatCard label="Late Minutes" value={totalLate} icon={Activity} tone={totalLate > 0 ? "warning" : "default"} />
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Latest Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="py-2 font-medium">Date</th>
                  {session.role !== Role.EMPLOYEE && <th className="font-medium">Employee</th>}
                  <th className="font-medium">Branch</th>
                  <th className="font-medium">Clock In</th>
                  <th className="font-medium">Clock Out</th>
                  <th className="font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {latest.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground">
                      No records yet
                    </td>
                  </tr>
                ) : (
                  latest.map((l) => (
                    <tr key={l.id} className="border-b last:border-0">
                      <td className="py-3">{formatDate(l.clockIn)}</td>
                      {session.role !== Role.EMPLOYEE && <td>{l.user.fullName}</td>}
                      <td>{l.branch.name}</td>
                      <td>{formatTime(l.clockIn)}</td>
                      <td>{l.clockOut ? formatTime(l.clockOut) : "—"}</td>
                      <td>
                        <AttendanceBadge status={l.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
