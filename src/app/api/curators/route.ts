import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { jsonError, requireRole } from "@/lib/rbac";
import { z } from "zod";

const MapSchema = z.object({
  curatorId: z.string().min(1),
  branchId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    await requireRole(Role.SUPER_ADMIN);
    const body = MapSchema.parse(await req.json());
    const mapping = await prisma.curatorMapping.upsert({
      where: { curatorId_branchId: { curatorId: body.curatorId, branchId: body.branchId } },
      create: body,
      update: {},
    });
    return NextResponse.json({ mapping });
  } catch (err) {
    return jsonError(err);
  }
}

export async function GET(req: NextRequest) {
  try {
    await requireRole(Role.SUPER_ADMIN, Role.MANAGER);
    const url = new URL(req.url);
    const curatorId = url.searchParams.get("curatorId");
    const mappings = await prisma.curatorMapping.findMany({
      where: curatorId ? { curatorId } : {},
      include: { branch: true, curator: { select: { id: true, fullName: true, email: true } } },
    });
    return NextResponse.json({ mappings });
  } catch (err) {
    return jsonError(err);
  }
}
