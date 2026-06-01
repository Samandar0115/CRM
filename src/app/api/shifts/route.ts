import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ShiftSchema } from "@/lib/validation";
import { jsonError, requireRole, requireSession } from "@/lib/rbac";

export async function GET() {
  try {
    const session = await requireSession();
    const shifts = await prisma.shift.findMany({
      where: { companyId: session.companyId },
      orderBy: { startTime: "asc" },
    });
    return NextResponse.json({ shifts });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole(Role.SUPER_ADMIN, Role.MANAGER);
    const body = ShiftSchema.parse(await req.json());
    const shift = await prisma.shift.create({
      data: { ...body, companyId: session.companyId },
    });
    return NextResponse.json({ shift }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
