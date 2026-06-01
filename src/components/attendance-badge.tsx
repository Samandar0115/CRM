import { Badge } from "@/components/ui/badge";
import { AttendanceStatus } from "@prisma/client";

const map: Record<AttendanceStatus, { label: string; variant: "success" | "warning" | "destructive" | "secondary" | "default" }> = {
  ON_TIME: { label: "On Time", variant: "success" },
  LATE: { label: "Late", variant: "warning" },
  EARLY_DEPARTURE: { label: "Early Departure", variant: "warning" },
  ABSENT: { label: "Absent", variant: "destructive" },
  OVERTIME: { label: "Overtime", variant: "default" },
};

export function AttendanceBadge({ status }: { status: AttendanceStatus }) {
  const cfg = map[status];
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
