import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireSession } from "@/lib/rbac";

export async function GET() {
  try {
    const session = await requireSession();
    const today = startOfDayUTC(new Date());
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    const [open, schedule, recent] = await Promise.all([
      prisma.attendanceLog.findFirst({
        where: { userId: session.sub, clockOut: null },
        include: { branch: true },
      }),
      prisma.schedule.findUnique({
        where: { userId_date: { userId: session.sub, date: today } },
        include: { shift: true },
      }),
      prisma.attendanceLog.findMany({
        where: { userId: session.sub, clockIn: { gte: today, lt: tomorrow } },
        orderBy: { clockIn: "desc" },
      }),
    ]);

    return NextResponse.json({ open, schedule, recent });
  } catch (err) {
    return jsonError(err);
  }
}

function startOfDayUTC(d: Date) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}
