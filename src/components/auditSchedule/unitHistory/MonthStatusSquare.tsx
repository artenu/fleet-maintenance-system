// src/components/auditSchedule/unitHistory/MonthStatusSquare.tsx
import { MONTH_STATUS_STYLES } from "@/constants/auditSchedule";
import type { AuditMonthStatus } from "@/types/TireAuditScheduleView";

interface MonthStatusSquareProps {
  status: AuditMonthStatus;
  size?: "sm" | "md";
  title?: string;
}

/** Kotak warna status audit satu bulan (✓ / D / ! / ✕ / kosong) */
export default function MonthStatusSquare({
  status,
  size = "md",
  title,
}: MonthStatusSquareProps) {
  const style = MONTH_STATUS_STYLES[status];
  const sizeClass = size === "sm" ? "h-[18px] w-[18px]" : "h-[22px] w-[22px]";
  return (
    <span
      title={title ?? style.label}
      className={`inline-flex shrink-0 items-center justify-center rounded-md border-2 text-[11px] font-extrabold ${sizeClass} ${style.className}`}>
      {style.symbol}
    </span>
  );
}
