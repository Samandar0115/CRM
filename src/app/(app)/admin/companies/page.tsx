import { redirect } from "next/navigation";
import { Building2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { Role } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/stat-card";

export default async function CompaniesPage() {
  const session = await getSession();
  if (!session || session.role !== Role.SUPER_ADMIN) redirect("/");

  const [companies, totalBranches, totalUsers] = await Promise.all([
    prisma.company.findMany({
      include: { _count: { select: { branches: true, users: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.branch.count(),
    prisma.user.count(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Companies</h1>
        <p className="text-sm text-muted-foreground">Tenants on the Verifix platform.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Total Companies" value={companies.length} icon={Building2} />
        <StatCard label="Total Branches" value={totalBranches} />
        <StatCard label="Total Users" value={totalUsers} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All tenants</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="py-2 font-medium">Name</th>
                <th className="font-medium">Slug</th>
                <th className="font-medium">Tier</th>
                <th className="font-medium">Branches</th>
                <th className="font-medium">Users</th>
                <th className="font-medium">Active</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((c) => (
                <tr key={c.id} className="border-b last:border-0">
                  <td className="py-3 font-medium">{c.name}</td>
                  <td>{c.slug}</td>
                  <td>{c.tier}</td>
                  <td>{c._count.branches}</td>
                  <td>{c._count.users}</td>
                  <td>{c.active ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
