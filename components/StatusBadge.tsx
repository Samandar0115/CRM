import { STATUS_LABELS, STATUS_COLORS } from "@/lib/constants";
import type { CustomerStatus } from "@/lib/types";

export default function StatusBadge({ status }: { status: CustomerStatus }) {
  return (
    <span className={`chip ${STATUS_COLORS[status]}`}>{STATUS_LABELS[status]}</span>
  );
}
