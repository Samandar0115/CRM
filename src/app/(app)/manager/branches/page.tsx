"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DataTable, type Column } from "@/components/data-table";

interface Branch {
  id: string;
  name: string;
  code: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  active: boolean;
  _count: { users: number; attendanceLogs: number };
}

export default function BranchesPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    code: "",
    latitude: 0,
    longitude: 0,
    radiusMeters: 50,
    allowedIPs: "",
    timezone: "UTC",
  });

  const { data, isLoading } = useQuery<{ branches: Branch[] }>({
    queryKey: ["branches"],
    queryFn: async () => {
      const r = await fetch("/api/branches");
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/branches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          allowedIPs: form.allowedIPs.split(",").map((s) => s.trim()).filter(Boolean),
        }),
      });
      if (!r.ok) throw new Error((await r.json()).error ?? "Failed");
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["branches"] });
      setOpen(false);
      setForm({ name: "", code: "", latitude: 0, longitude: 0, radiusMeters: 50, allowedIPs: "", timezone: "UTC" });
    },
  });

  const columns: Column<Branch>[] = [
    { key: "name", header: "Name", sortable: true },
    { key: "code", header: "Code", sortable: true },
    { key: "location", header: "Coordinates", render: (b) => `${b.latitude.toFixed(4)}, ${b.longitude.toFixed(4)}` },
    { key: "radiusMeters", header: "Radius", render: (b) => `${b.radiusMeters} m`, sortable: true },
    { key: "users", header: "Employees", accessor: (b) => b._count.users, render: (b) => b._count.users, sortable: true },
    { key: "active", header: "Status", render: (b) => (b.active ? "Active" : "Inactive") },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Branches</h1>
          <p className="text-sm text-muted-foreground">Manage geofenced locations.</p>
        </div>
        <Button onClick={() => setOpen((v) => !v)}>
          <Plus className="h-4 w-4" /> New branch
        </Button>
      </div>

      {open && (
        <Card>
          <CardHeader>
            <CardTitle>Create branch</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-3 md:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                create.mutate();
              }}
            >
              <Field label="Name">
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </Field>
              <Field label="Code">
                <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
              </Field>
              <Field label="Latitude">
                <Input
                  type="number"
                  step="any"
                  value={form.latitude}
                  onChange={(e) => setForm({ ...form, latitude: Number(e.target.value) })}
                />
              </Field>
              <Field label="Longitude">
                <Input
                  type="number"
                  step="any"
                  value={form.longitude}
                  onChange={(e) => setForm({ ...form, longitude: Number(e.target.value) })}
                />
              </Field>
              <Field label="Radius (m)">
                <Input
                  type="number"
                  value={form.radiusMeters}
                  onChange={(e) => setForm({ ...form, radiusMeters: Number(e.target.value) })}
                />
              </Field>
              <Field label="Timezone">
                <Input value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} />
              </Field>
              <Field label="Allowed IPs (comma-separated)" wide>
                <Input value={form.allowedIPs} onChange={(e) => setForm({ ...form, allowedIPs: e.target.value })} />
              </Field>
              <div className="md:col-span-2 flex items-center gap-2">
                <Button type="submit" disabled={create.isPending}>
                  {create.isPending ? "Saving…" : "Save"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                {create.error ? <p className="text-sm text-destructive">{create.error.message}</p> : null}
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>All branches</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : (
            <DataTable
              data={data?.branches ?? []}
              columns={columns}
              searchKeys={["name", "code"]}
              pageSize={15}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "md:col-span-2 space-y-1" : "space-y-1"}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}
