"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/utils";

interface Report {
  id: string;
  user: { id: string; fullName: string; email: string };
  month: string;
  baseEarned: string;
  overtimePay: string;
  deductions: string;
  finalPayout: string;
  status: "DRAFT" | "APPROVED" | "PAID";
}

export default function PayrollPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    userId: "",
    periodStart: firstOfMonth(),
    periodEnd: today(),
  });

  const reports = useQuery<{ reports: Report[] }>({
    queryKey: ["payroll"],
    queryFn: async () => {
      const r = await fetch("/api/payroll");
      return r.json();
    },
  });

  const users = useQuery<{ users: { id: string; fullName: string }[] }>({
    queryKey: ["users"],
    queryFn: async () => {
      const r = await fetch("/api/users");
      return r.json();
    },
  });

  const generate = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/payroll/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!r.ok) throw new Error((await r.json()).error ?? "Failed");
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["payroll"] }),
  });

  const columns: Column<Report>[] = [
    { key: "month", header: "Period", sortable: true },
    { key: "user", header: "Employee", render: (r) => r.user.fullName, sortable: true, accessor: (r) => r.user.fullName },
    { key: "baseEarned", header: "Base", render: (r) => formatMoney(r.baseEarned) },
    { key: "overtimePay", header: "Overtime", render: (r) => formatMoney(r.overtimePay) },
    { key: "deductions", header: "Deductions", render: (r) => formatMoney(r.deductions) },
    { key: "finalPayout", header: "Final", render: (r) => <span className="font-semibold">{formatMoney(r.finalPayout)}</span> },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <Badge variant={r.status === "PAID" ? "success" : r.status === "APPROVED" ? "default" : "secondary"}>
          {r.status}
        </Badge>
      ),
    },
  ];

  const isAdminOrMgr = users.data?.users && users.data.users.length > 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Payroll</h1>
        <p className="text-sm text-muted-foreground">Logic-driven calculations based on verified attendance.</p>
      </div>

      {isAdminOrMgr && (
        <Card>
          <CardHeader>
            <CardTitle>Generate report</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-3 md:grid-cols-4"
              onSubmit={(e) => {
                e.preventDefault();
                generate.mutate();
              }}
            >
              <div className="space-y-1">
                <Label>Employee</Label>
                <select
                  className="flex h-10 w-full rounded-md border bg-background px-3 text-sm"
                  value={form.userId}
                  onChange={(e) => setForm({ ...form, userId: e.target.value })}
                  required
                >
                  <option value="">— Select —</option>
                  {users.data?.users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>From</Label>
                <Input
                  type="date"
                  value={form.periodStart}
                  onChange={(e) => setForm({ ...form, periodStart: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>To</Label>
                <Input type="date" value={form.periodEnd} onChange={(e) => setForm({ ...form, periodEnd: e.target.value })} />
              </div>
              <div className="flex items-end">
                <Button type="submit" disabled={generate.isPending} className="w-full">
                  {generate.isPending ? "Computing…" : "Generate"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Reports</CardTitle>
        </CardHeader>
        <CardContent>
          {reports.isLoading ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : (
            <DataTable
              data={reports.data?.reports ?? []}
              columns={columns}
              searchKeys={["month"]}
              pageSize={15}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function firstOfMonth() {
  const d = new Date();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-01`;
}
function today() {
  return new Date().toISOString().slice(0, 10);
}
