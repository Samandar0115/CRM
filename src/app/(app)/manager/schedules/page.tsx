"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ShiftRow {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  gracePeriodMinutes: number;
  isNightShift: boolean;
  overtimeAfterHours: number;
}

export default function SchedulesPage() {
  const qc = useQueryClient();
  const shifts = useQuery<{ shifts: ShiftRow[] }>({
    queryKey: ["shifts"],
    queryFn: async () => {
      const r = await fetch("/api/shifts");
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

  const [shiftForm, setShiftForm] = useState({
    name: "",
    startTime: "09:00",
    endTime: "18:00",
    gracePeriodMinutes: 5,
    isNightShift: false,
    overtimeAfterHours: 8,
  });
  const [scheduleForm, setScheduleForm] = useState({
    userId: "",
    shiftId: "",
    date: new Date().toISOString().slice(0, 10),
    isRestDay: false,
  });

  const createShift = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/shifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(shiftForm),
      });
      if (!r.ok) throw new Error((await r.json()).error ?? "Failed");
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["shifts"] }),
  });

  const assignSchedule = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(scheduleForm),
      });
      if (!r.ok) throw new Error((await r.json()).error ?? "Failed");
      return r.json();
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Shifts & Schedules</h1>
        <p className="text-sm text-muted-foreground">Define shift templates and assign them to employees.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Create shift</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                createShift.mutate();
              }}
            >
              <div className="space-y-1">
                <Label>Name</Label>
                <Input value={shiftForm.name} onChange={(e) => setShiftForm({ ...shiftForm, name: e.target.value })} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Start</Label>
                  <Input type="time" value={shiftForm.startTime} onChange={(e) => setShiftForm({ ...shiftForm, startTime: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>End</Label>
                  <Input type="time" value={shiftForm.endTime} onChange={(e) => setShiftForm({ ...shiftForm, endTime: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>Grace (min)</Label>
                  <Input
                    type="number"
                    value={shiftForm.gracePeriodMinutes}
                    onChange={(e) => setShiftForm({ ...shiftForm, gracePeriodMinutes: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Overtime after (h)</Label>
                  <Input
                    type="number"
                    step="0.25"
                    value={shiftForm.overtimeAfterHours}
                    onChange={(e) => setShiftForm({ ...shiftForm, overtimeAfterHours: Number(e.target.value) })}
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={shiftForm.isNightShift}
                  onChange={(e) => setShiftForm({ ...shiftForm, isNightShift: e.target.checked })}
                />
                Night shift (crosses midnight)
              </label>
              <Button type="submit" disabled={createShift.isPending}>
                {createShift.isPending ? "Saving…" : "Create shift"}
              </Button>
              {createShift.error ? <p className="text-sm text-destructive">{createShift.error.message}</p> : null}
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Assign schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                assignSchedule.mutate();
              }}
            >
              <div className="space-y-1">
                <Label>Employee</Label>
                <select
                  className="flex h-10 w-full rounded-md border bg-background px-3 text-sm"
                  value={scheduleForm.userId}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, userId: e.target.value })}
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
                <Label>Shift</Label>
                <select
                  className="flex h-10 w-full rounded-md border bg-background px-3 text-sm"
                  value={scheduleForm.shiftId}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, shiftId: e.target.value })}
                  required
                >
                  <option value="">— Select —</option>
                  {shifts.data?.shifts.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.startTime}–{s.endTime})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={scheduleForm.date}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })}
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={scheduleForm.isRestDay}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, isRestDay: e.target.checked })}
                />
                Mark as rest day
              </label>
              <Button type="submit" disabled={assignSchedule.isPending}>
                {assignSchedule.isPending ? "Saving…" : "Assign"}
              </Button>
              {assignSchedule.error ? <p className="text-sm text-destructive">{assignSchedule.error.message}</p> : null}
              {assignSchedule.isSuccess ? <p className="text-sm text-emerald-500">Saved.</p> : null}
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Shift templates</CardTitle>
        </CardHeader>
        <CardContent>
          {shifts.isLoading ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : (
            <ul className="divide-y">
              {shifts.data?.shifts.map((s) => (
                <li key={s.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {s.startTime} – {s.endTime} · grace {s.gracePeriodMinutes}m · OT &gt; {s.overtimeAfterHours}h
                    </p>
                  </div>
                  {s.isNightShift ? (
                    <span className="text-xs text-amber-500">Night</span>
                  ) : (
                    <span className="text-xs text-muted-foreground">Day</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
