import { Prisma, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hash = (p: string) => bcrypt.hash(p, 10);

  const company = await prisma.company.upsert({
    where: { slug: "verifix-demo" },
    create: { name: "Verifix Demo Corp", slug: "verifix-demo", tier: "ENTERPRISE" },
    update: {},
  });

  const region = await prisma.region.upsert({
    where: { id: "region-default" },
    create: { id: "region-default", companyId: company.id, name: "Central" },
    update: {},
  });

  const branch = await prisma.branch.upsert({
    where: { companyId_code: { companyId: company.id, code: "HQ" } },
    create: {
      companyId: company.id,
      regionId: region.id,
      name: "Headquarters",
      code: "HQ",
      latitude: 41.3111,
      longitude: 69.2797,
      radiusMeters: 75,
      timezone: "Asia/Tashkent",
    },
    update: {},
  });

  const department = await prisma.department.upsert({
    where: { id: "dept-engineering" },
    create: { id: "dept-engineering", companyId: company.id, name: "Engineering" },
    update: {},
  });

  const position = await prisma.position.upsert({
    where: { id: "pos-engineer" },
    create: {
      id: "pos-engineer",
      companyId: company.id,
      departmentId: department.id,
      title: "Software Engineer",
      baseHourly: new Prisma.Decimal(15),
    },
    update: {},
  });

  const shift = await prisma.shift.upsert({
    where: { id: "shift-9to6" },
    create: {
      id: "shift-9to6",
      companyId: company.id,
      name: "Day 09–18",
      startTime: "09:00",
      endTime: "18:00",
      gracePeriodMinutes: 5,
      overtimeAfterHours: 8,
    },
    update: {},
  });

  await prisma.penaltyRule.deleteMany({ where: { companyId: company.id } });
  await prisma.penaltyRule.createMany({
    data: [
      { companyId: company.id, minMinutesLate: 6, deductionAmount: new Prisma.Decimal(2), description: "Late 6–15m" },
      { companyId: company.id, minMinutesLate: 16, deductionAmount: new Prisma.Decimal(5), description: "Late 16–30m" },
      { companyId: company.id, minMinutesLate: 31, deductionAmount: new Prisma.Decimal(15), description: "Late >30m" },
    ],
  });

  const users = [
    { email: "admin@verifix.dev", role: "SUPER_ADMIN" as const, name: "Adina Yusupova" },
    { email: "manager@verifix.dev", role: "MANAGER" as const, name: "Bekhruz Karimov" },
    { email: "alice@verifix.dev", role: "EMPLOYEE" as const, name: "Alice Doe" },
    { email: "bob@verifix.dev", role: "EMPLOYEE" as const, name: "Bob Lee" },
  ];

  for (const u of users) {
    const passwordHash = await hash(u.role === "SUPER_ADMIN" ? "admin1234" : "verifix1234");
    await prisma.user.upsert({
      where: { companyId_email: { companyId: company.id, email: u.email } },
      create: {
        companyId: company.id,
        email: u.email,
        passwordHash,
        fullName: u.name,
        role: u.role,
        branchId: branch.id,
        departmentId: u.role === "EMPLOYEE" ? department.id : null,
        positionId: u.role === "EMPLOYEE" ? position.id : null,
      },
      update: { passwordHash, fullName: u.name, role: u.role },
    });
  }

  const employees = await prisma.user.findMany({
    where: { companyId: company.id, role: "EMPLOYEE" },
  });
  const manager = await prisma.user.findFirst({
    where: { companyId: company.id, role: "MANAGER" },
  });

  if (manager) {
    await prisma.curatorMapping.upsert({
      where: { curatorId_branchId: { curatorId: manager.id, branchId: branch.id } },
      create: { curatorId: manager.id, branchId: branch.id },
      update: {},
    });
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  for (let i = 0; i < 7; i++) {
    const day = new Date(today.getTime() - i * 86_400_000);
    for (const emp of employees) {
      await prisma.schedule.upsert({
        where: { userId_date: { userId: emp.id, date: day } },
        create: { userId: emp.id, shiftId: shift.id, date: day, isRestDay: day.getUTCDay() === 0 },
        update: {},
      });
    }
  }

  console.log("Seed complete:");
  console.log("  SUPER_ADMIN → admin@verifix.dev / admin1234");
  console.log("  MANAGER     → manager@verifix.dev / verifix1234");
  console.log("  EMPLOYEE    → alice@verifix.dev / verifix1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
