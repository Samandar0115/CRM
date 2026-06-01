import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { UserCreateSchema } from "@/lib/validation";
import { jsonError, requireRole, requireSession } from "@/lib/rbac";
import { hashPassword } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const url = new URL(req.url);
    const branchId = url.searchParams.get("branchId");
    const role = url.searchParams.get("role");
    const q = url.searchParams.get("q") ?? "";

    if (session.role === Role.EMPLOYEE) {
      const me = await prisma.user.findUnique({
        where: { id: session.sub },
        include: { branch: true, department: true, position: true },
      });
      return NextResponse.json({ users: me ? [me] : [] });
    }

    const where: Record<string, unknown> = { companyId: session.companyId };
    if (branchId) where.branchId = branchId;
    if (role) where.role = role;
    if (q) where.OR = [
      { fullName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
    ];

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        status: true,
        branch: { select: { id: true, name: true } },
        department: { select: { id: true, name: true } },
        position: { select: { id: true, title: true } },
      },
      orderBy: { fullName: "asc" },
      take: 500,
    });
    return NextResponse.json({ users });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole(Role.SUPER_ADMIN);
    const body = UserCreateSchema.parse(await req.json());
    const passwordHash = await hashPassword(body.password);
    const user = await prisma.user.create({
      data: {
        companyId: session.companyId,
        email: body.email.toLowerCase(),
        passwordHash,
        fullName: body.fullName,
        role: body.role,
        branchId: body.branchId ?? null,
        departmentId: body.departmentId ?? null,
        positionId: body.positionId ?? null,
      },
      select: { id: true, email: true, fullName: true, role: true },
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
