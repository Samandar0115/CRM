import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { BranchSchema } from "@/lib/validation";
import { jsonError, requireRole, requireSession } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? "";
    const branches = await prisma.branch.findMany({
      where: {
        companyId: session.companyId,
        ...(q
          ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { code: { contains: q, mode: "insensitive" } }] }
          : {}),
      },
      include: { _count: { select: { users: true, attendanceLogs: true } } },
      orderBy: { name: "asc" },
      take: 500,
    });
    return NextResponse.json({ branches });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole(Role.SUPER_ADMIN);
    const body = BranchSchema.parse(await req.json());
    const branch = await prisma.branch.create({
      data: {
        ...body,
        companyId: session.companyId,
      },
    });
    return NextResponse.json({ branch }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
