import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { jsonError, requireSession } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const url = new URL(req.url);
    const month = url.searchParams.get("month");
    const userId = url.searchParams.get("userId");

    const where: Record<string, unknown> = {};
    if (session.role === Role.EMPLOYEE) {
      where.userId = session.sub;
    } else {
      where.user = { companyId: session.companyId };
      if (userId) where.userId = userId;
    }
    if (month) where.month = month;

    const reports = await prisma.payrollReport.findMany({
      where,
      include: { user: { select: { id: true, fullName: true, email: true } } },
      orderBy: [{ month: "desc" }, { generatedAt: "desc" }],
      take: 200,
    });
    return NextResponse.json({ reports });
  } catch (err) {
    return jsonError(err);
  }
}
