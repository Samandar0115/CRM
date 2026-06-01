import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { BranchSchema } from "@/lib/validation";
import { jsonError, requireRole, requireSession } from "@/lib/rbac";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireSession();
    const branch = await prisma.branch.findFirst({
      where: { id: params.id, companyId: session.companyId },
      include: { region: true, _count: { select: { users: true } } },
    });
    if (!branch) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ branch });
  } catch (err) {
    return jsonError(err);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireRole(Role.SUPER_ADMIN);
    const body = BranchSchema.partial().parse(await req.json());
    const branch = await prisma.branch.update({
      where: { id: params.id, companyId: session.companyId },
      data: body,
    });
    return NextResponse.json({ branch });
  } catch (err) {
    return jsonError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireRole(Role.SUPER_ADMIN);
    await prisma.branch.update({
      where: { id: params.id, companyId: session.companyId },
      data: { active: false },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err);
  }
}
