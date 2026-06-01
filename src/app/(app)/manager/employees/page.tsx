"use client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";

interface UserRow {
  id: string;
  fullName: string;
  email: string;
  role: string;
  status: string;
  branch: { id: string; name: string } | null;
  department: { id: string; name: string } | null;
  position: { id: string; title: string } | null;
}

export default function EmployeesPage() {
  const { data, isLoading } = useQuery<{ users: UserRow[] }>({
    queryKey: ["users"],
    queryFn: async () => {
      const r = await fetch("/api/users");
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });

  const columns: Column<UserRow>[] = [
    { key: "fullName", header: "Name", sortable: true },
    { key: "email", header: "Email", sortable: true },
    {
      key: "role",
      header: "Role",
      render: (u) => <Badge variant={u.role === "SUPER_ADMIN" ? "default" : u.role === "MANAGER" ? "secondary" : "outline"}>{u.role}</Badge>,
    },
    { key: "branch", header: "Branch", render: (u) => u.branch?.name ?? "—" },
    { key: "department", header: "Department", render: (u) => u.department?.name ?? "—" },
    { key: "position", header: "Position", render: (u) => u.position?.title ?? "—" },
    {
      key: "status",
      header: "Status",
      render: (u) => (
        <Badge variant={u.status === "ACTIVE" ? "success" : u.status === "SUSPENDED" ? "warning" : "destructive"}>
          {u.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Employees</h1>
        <p className="text-sm text-muted-foreground">Manage workforce roster.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Directory</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : (
            <DataTable
              data={data?.users ?? []}
              columns={columns}
              searchKeys={["fullName", "email"]}
              pageSize={15}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
