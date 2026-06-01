import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ClockCard } from "@/components/clock-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export default async function ClockPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    include: { branch: true, position: true, department: true },
  });

  const upcoming = await prisma.schedule.findMany({
    where: {
      userId: session.sub,
      date: { gte: startOfDayUTC(new Date()) },
    },
    include: { shift: true },
    orderBy: { date: "asc" },
    take: 7,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Clock In / Out</h1>
        <p className="text-sm text-muted-foreground">
          Validated by geofence and IP. Your location is captured at the moment of clock-in.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <ClockCard branchId={user?.branchId ?? null} />
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Assigned branch and upcoming schedule</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <Row label="Name" value={user?.fullName ?? "—"} />
            <Row label="Email" value={user?.email ?? "—"} />
            <Row label="Branch" value={user?.branch ? `${user.branch.name} (${user.branch.code})` : "Not assigned"} />
            <Row label="Department" value={user?.department?.name ?? "—"} />
            <Row label="Position" value={user?.position?.title ?? "—"} />
            <div className="pt-2">
              <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">Upcoming shifts</p>
              {upcoming.length === 0 ? (
                <p className="text-muted-foreground">Nothing scheduled.</p>
              ) : (
                <ul className="space-y-1">
                  {upcoming.map((s) => (
                    <li key={s.id} className="flex items-center justify-between rounded border px-3 py-2">
                      <span>{formatDate(s.date)}</span>
                      <span className="text-muted-foreground">
                        {s.isRestDay ? "Rest day" : `${s.shift.name} · ${s.shift.startTime}–${s.shift.endTime}`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b py-2 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function startOfDayUTC(d: Date) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}
