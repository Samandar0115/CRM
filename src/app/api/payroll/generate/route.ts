import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { generatePayrollReport } from "@/lib/payroll";
import { jsonError, requireRole } from "@/lib/rbac";
import { PayrollGenerateSchema } from "@/lib/validation";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole(Role.SUPER_ADMIN, Role.MANAGER);
    const body = PayrollGenerateSchema.parse(await req.json());
    const user = await prisma.user.findFirst({
      where: { id: body.userId, companyId: session.companyId },
    });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const report = await generatePayrollReport(
      body.userId,
      new Date(body.periodStart),
      new Date(body.periodEnd)
    );
    return NextResponse.json({ report });
  } catch (err) {
    return jsonError(err);
  }
}
