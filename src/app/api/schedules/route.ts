import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ScheduleSchema } from "@/lib/validation";
import { jsonError, requireRole, requireSession } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const url = new URL(req.url);
    const userId = url.searchParams.get("userId") ?? session.sub;
    const from = url.searchParams.get("from");
    const to = url.searchParams.get("to");

    if (session.role === Role.EMPLOYEE && userId !== session.sub) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const schedules = await prisma.schedule.findMany({
      where: {
        userId,
        ...(from || to
          ? { date: { ...(from ? { gte: new Date(from) } : {}), ...(to ? { lte: new Date(to) } : {}) } }
          : {}),
      },
      include: { shift: true },
      orderBy: { date: "asc" },
    });
    return NextResponse.json({ schedules });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(Role.SUPER_ADMIN, Role.MANAGER);
    const body = ScheduleSchema.parse(await req.json());
    const schedule = await prisma.schedule.upsert({
      where: { userId_date: { userId: body.userId, date: new Date(body.date) } },
      create: {
        userId: body.userId,
        shiftId: body.shiftId,
        date: new Date(body.date),
        isRestDay: body.isRestDay,
      },
      update: { shiftId: body.shiftId, isRestDay: body.isRestDay },
    });
    return NextResponse.json({ schedule });
  } catch (err) {
    return jsonError(err);
  }
}
