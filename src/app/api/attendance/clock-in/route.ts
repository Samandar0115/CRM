import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ClockInSchema } from "@/lib/validation";
import { jsonError, requireSession } from "@/lib/rbac";
import { isIPAllowed, isWithinGeofence } from "@/lib/geo";
import { evaluateClockIn } from "@/lib/attendance";

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = ClockInSchema.parse(await req.json());

    const branch = await prisma.branch.findFirst({
      where: { id: body.branchId, companyId: session.companyId, active: true },
    });
    if (!branch) return NextResponse.json({ error: "Branch not found" }, { status: 404 });

    const ip = (req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "").split(",")[0].trim();
    if (!isIPAllowed(ip, branch.allowedIPs)) {
      return NextResponse.json({ error: "Clock-in from this network is not allowed" }, { status: 403 });
    }

    const fence = isWithinGeofence(
      { lat: body.latitude, lng: body.longitude },
      { lat: branch.latitude, lng: branch.longitude },
      branch.radiusMeters
    );
    if (!fence.ok) {
      return NextResponse.json(
        { error: "Outside branch geofence", distance: Math.round(fence.distance) },
        { status: 403 }
      );
    }

    const today = startOfDayUTC(new Date());
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    const existing = await prisma.attendanceLog.findFirst({
      where: { userId: session.sub, clockIn: { gte: today, lt: tomorrow }, clockOut: null },
    });
    if (existing) return NextResponse.json({ error: "Already clocked in" }, { status: 409 });

    const schedule = await prisma.schedule.findUnique({
      where: { userId_date: { userId: session.sub, date: today } },
      include: { shift: true },
    });
    if (!schedule || schedule.isRestDay) {
      return NextResponse.json({ error: "No active shift scheduled for today" }, { status: 400 });
    }

    const now = new Date();
    const evalResult = evaluateClockIn(now, schedule.shift);

    const log = await prisma.attendanceLog.create({
      data: {
        userId: session.sub,
        branchId: branch.id,
        clockIn: now,
        latitude: body.latitude,
        longitude: body.longitude,
        distanceMeters: fence.distance,
        ipAddress: ip || null,
        verifiedByFace: (body.faceScore ?? 0) >= 0.8,
        faceScore: body.faceScore ?? null,
        status: evalResult.status,
        minutesLate: evalResult.minutesLate,
      },
    });

    return NextResponse.json({ log });
  } catch (err) {
    return jsonError(err);
  }
}

function startOfDayUTC(d: Date) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}
