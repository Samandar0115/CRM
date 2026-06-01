"use client";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Loader2, LogIn, LogOut, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AttendanceBadge } from "@/components/attendance-badge";
import { formatTime, minutesToHHMM } from "@/lib/utils";
import type { AttendanceLog, Branch, Schedule, Shift } from "@prisma/client";

interface Status {
  open: (AttendanceLog & { branch: Branch }) | null;
  schedule: (Schedule & { shift: Shift }) | null;
  recent: AttendanceLog[];
}

export function ClockCard({ branchId }: { branchId: string | null }) {
  const qc = useQueryClient();
  const [coords, setCoords] = useState<{ lat: number; lng: number; acc: number } | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation not supported in this browser");
      return;
    }
    const watch = navigator.geolocation.watchPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy });
        setGeoError(null);
      },
      (err) => setGeoError(err.message),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 5_000 }
    );
    return () => navigator.geolocation.clearWatch(watch);
  }, []);

  const status = useQuery<Status>({
    queryKey: ["attendance-status"],
    queryFn: async () => {
      const r = await fetch("/api/attendance/status");
      if (!r.ok) throw new Error("Failed to load status");
      return r.json();
    },
    refetchInterval: 30_000,
  });

  const clockIn = useMutation({
    mutationFn: async () => {
      if (!coords) throw new Error("Location unavailable");
      if (!branchId) throw new Error("No branch assigned");
      const r = await fetch("/api/attendance/clock-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ latitude: coords.lat, longitude: coords.lng, branchId }),
      });
      if (!r.ok) throw new Error((await r.json()).error ?? "Failed to clock in");
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attendance-status"] }),
  });

  const clockOut = useMutation({
    mutationFn: async () => {
      if (!coords) throw new Error("Location unavailable");
      const r = await fetch("/api/attendance/clock-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ latitude: coords.lat, longitude: coords.lng }),
      });
      if (!r.ok) throw new Error((await r.json()).error ?? "Failed to clock out");
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attendance-status"] }),
  });

  const open = status.data?.open;
  const schedule = status.data?.schedule;
  const mutating = clockIn.isPending || clockOut.isPending;
  const error = clockIn.error?.message ?? clockOut.error?.message ?? null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Attendance</span>
          {schedule ? <AttendanceBadge status={open?.status ?? "ON_TIME"} /> : null}
        </CardTitle>
        <CardDescription>
          {schedule
            ? `Today's shift: ${schedule.shift.name} (${schedule.shift.startTime} — ${schedule.shift.endTime})`
            : "No shift scheduled for today"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-md border bg-muted/30 p-4 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {coords ? (
              <span>
                {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)} · ±{Math.round(coords.acc)}m
              </span>
            ) : geoError ? (
              <span className="text-destructive">{geoError}</span>
            ) : (
              <span>Acquiring GPS…</span>
            )}
          </div>
        </div>

        {open ? (
          <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Clocked in at {formatTime(open.clockIn)} · {open.branch.name}</span>
            </div>
            {open.minutesLate > 0 && (
              <p className="mt-2 text-xs text-amber-600">{open.minutesLate} min late ({minutesToHHMM(open.minutesLate)})</p>
            )}
          </div>
        ) : null}

        {error ? (
          <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertTriangle className="h-4 w-4" /> {error}
          </div>
        ) : null}

        <div className="flex gap-2">
          {open ? (
            <Button onClick={() => clockOut.mutate()} disabled={mutating || !coords} className="flex-1">
              {clockOut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
              Clock Out
            </Button>
          ) : (
            <Button
              onClick={() => clockIn.mutate()}
              disabled={mutating || !coords || !schedule || !branchId}
              className="flex-1"
            >
              {clockIn.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
              Clock In
            </Button>
          )}
        </div>

        {status.data && status.data.recent.length > 0 && (
          <div className="space-y-2 pt-2">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Today</p>
            <ul className="space-y-1 text-sm">
              {status.data.recent.map((r) => (
                <li key={r.id} className="flex items-center justify-between rounded border px-3 py-2">
                  <span>
                    {formatTime(r.clockIn)} → {r.clockOut ? formatTime(r.clockOut) : "—"}
                  </span>
                  <AttendanceBadge status={r.status} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
