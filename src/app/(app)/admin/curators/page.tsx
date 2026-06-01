"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface Branch { id: string; name: string }
interface Manager { id: string; fullName: string; email: string; role: string }
interface Mapping { id: string; branch: Branch; curator: Manager }

export default function CuratorsPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ curatorId: "", branchId: "" });

  const mappings = useQuery<{ mappings: Mapping[] }>({
    queryKey: ["curators"],
    queryFn: async () => (await fetch("/api/curators")).json(),
  });
  const users = useQuery<{ users: Manager[] }>({
    queryKey: ["users", "MANAGER"],
    queryFn: async () => (await fetch("/api/users?role=MANAGER")).json(),
  });
  const branches = useQuery<{ branches: Branch[] }>({
    queryKey: ["branches"],
    queryFn: async () => (await fetch("/api/branches")).json(),
  });

  const assign = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/curators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!r.ok) throw new Error((await r.json()).error ?? "Failed");
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["curators"] }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Curators</h1>
        <p className="text-sm text-muted-foreground">Map managers to the branches they oversee.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Assign curator</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-3 md:grid-cols-3"
            onSubmit={(e) => {
              e.preventDefault();
              assign.mutate();
            }}
          >
            <div className="space-y-1">
              <Label>Manager</Label>
              <select
                className="flex h-10 w-full rounded-md border bg-background px-3 text-sm"
                value={form.curatorId}
                onChange={(e) => setForm({ ...form, curatorId: e.target.value })}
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
              <Label>Branch</Label>
              <select
                className="flex h-10 w-full rounded-md border bg-background px-3 text-sm"
                value={form.branchId}
                onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                required
              >
                <option value="">— Select —</option>
                {branches.data?.branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <Button type="submit" disabled={assign.isPending} className="w-full">
                {assign.isPending ? "Saving…" : "Assign"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current mappings</CardTitle>
        </CardHeader>
        <CardContent>
          {mappings.isLoading ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : (
            <ul className="divide-y">
              {(mappings.data?.mappings ?? []).map((m) => (
                <li key={m.id} className="flex items-center justify-between py-3">
                  <span>{m.curator.fullName}</span>
                  <span className="text-muted-foreground">{m.branch.name}</span>
                </li>
              ))}
              {(mappings.data?.mappings ?? []).length === 0 && (
                <li className="py-6 text-center text-muted-foreground">No mappings yet</li>
              )}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
