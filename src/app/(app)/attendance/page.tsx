"use client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/data-table";
import { AttendanceBadge } from "@/components/attendance-badge";
import { formatDate, formatTime, minutesToHHMM } from "@/lib/utils";
import type { AttendanceLog } from "@prisma/client";

type Row = AttendanceLog & {
  user: { id: string; fullName: string; email: string };
  branch: { id: string; name: string; code: string };
};

export default function AttendancePage() {
  const { data, isLoading } = useQuery<{ items: Row[]; total: number }>({
    queryKey: ["attendance-logs"],
    queryFn: async () => {
      const r = await fetch("/api/attendance/logs?pageSize=100");
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });

  const columns: Column<Row>[] = [
    {
      key: "clockIn",
      header: "Date",
      sortable: true,
      accessor: (r) => new Date(r.clockIn).getTime(),
      render: (r) => formatDate(r.clockIn),
    },
    { key: "userName", header: "Employee", sortable: true, accessor: (r) => r.user.fullName, render: (r) => r.user.fullName },
    { key: "branchName", header: "Branch", sortable: true, accessor: (r) => r.branch.name, render: (r) => r.branch.name },
    { key: "clockInTime", header: "In", render: (r) => formatTime(r.clockIn) },
    { key: "clockOutTime", header: "Out", render: (r) => (r.clockOut ? formatTime(r.clockOut) : "—") },
    { key: "worked", header: "Worked", accessor: (r) => r.workedMinutes, render: (r) => minutesToHHMM(r.workedMinutes) },
    { key: "late", header: "Late (min)", sortable: true, accessor: (r) => r.minutesLate, render: (r) => r.minutesLate },
    { key: "status", header: "Status", render: (r) => <AttendanceBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Attendance Logs</h1>
        <p className="text-sm text-muted-foreground">Filter, sort, and audit attendance records.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Records</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : (
            <DataTable
              data={data?.items ?? []}
              columns={columns}
              searchKeys={["id"]}
              pageSize={15}
              emptyMessage="No attendance records"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
