import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ClockOutSchema } from "@/lib/validation";
import { jsonError, requireSession } from "@/lib/rbac";
import { evaluateClockOut } from "@/lib/attendance";
import { isWithinGeofence } from "@/lib/geo";

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = ClockOutSchema.parse(await req.json());
    const now = new Date();

    const open = await prisma.attendanceLog.findFirst({
      where: { userId: session.sub, clockOut: null },
      orderBy: { clockIn: "desc" },
      include: { branch: true },
    });
    if (!open) return NextResponse.json({ error: "No open attendance log" }, { status: 404 });

    const fence = isWithinGeofence(
      { lat: body.latitude, lng: body.longitude },
      { lat: open.branch.latitude, lng: open.branch.longitude },
      open.branch.radiusMeters
    );

    const today = startOfDayUTC(open.clockIn);
    const schedule = await prisma.schedule.findUnique({
      where: { userId_date: { userId: session.sub, date: today } },
      include: { shift: true },
    });
    if (!schedule) return NextResponse.json({ error: "No schedule found" }, { status: 400 });

    const result = evaluateClockOut(open.clockIn, now, schedule.shift);

    const updated = await prisma.attendanceLog.update({
      where: { id: open.id },
      data: {
        clockOut: now,
        status: result.status,
        minutesEarly: result.minutesEarly,
        workedMinutes: result.workedMinutes,
        overtimeMinutes: result.overtimeMinutes,
        notes: fence.ok ? null : `Out-of-fence clock-out (${Math.round(fence.distance)}m)`,
      },
    });

    return NextResponse.json({ log: updated });
  } catch (err) {
    return jsonError(err);
  }
}

function startOfDayUTC(d: Date) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}
