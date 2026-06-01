import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { jsonError, requireSession } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const url = new URL(req.url);
    const branchId = url.searchParams.get("branchId");
    const userId = url.searchParams.get("userId");
    const status = url.searchParams.get("status");
    const from = url.searchParams.get("from");
    const to = url.searchParams.get("to");
    const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
    const pageSize = Math.min(100, Math.max(5, Number(url.searchParams.get("pageSize") ?? 25)));

    const where: Record<string, unknown> = {};
    if (session.role === Role.EMPLOYEE) {
      where.userId = session.sub;
    } else if (session.role === Role.MANAGER) {
      const mappings = await prisma.curatorMapping.findMany({
        where: { curatorId: session.sub },
        select: { branchId: true },
      });
      const branchIds = mappings.map((m) => m.branchId);
      where.branchId = branchId && branchIds.includes(branchId) ? branchId : { in: branchIds };
      if (userId) where.userId = userId;
    } else {
      where.user = { companyId: session.companyId };
      if (branchId) where.branchId = branchId;
      if (userId) where.userId = userId;
    }
    if (status) where.status = status;
    if (from || to) {
      where.clockIn = {
        ...(from ? { gte: new Date(from) } : {}),
        ...(to ? { lte: new Date(to) } : {}),
      };
    }

    const [items, total] = await Promise.all([
      prisma.attendanceLog.findMany({
        where,
        include: {
          user: { select: { id: true, fullName: true, email: true } },
          branch: { select: { id: true, name: true, code: true } },
        },
        orderBy: { clockIn: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.attendanceLog.count({ where }),
    ]);

    return NextResponse.json({ items, total, page, pageSize });
  } catch (err) {
    return jsonError(err);
  }
}
