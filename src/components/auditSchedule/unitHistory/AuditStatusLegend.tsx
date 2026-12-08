// src/components/auditSchedule/unitHistory/AuditStatusLegend.tsx
import {
  LEGEND_MONTH_STATUSES,
  MONTH_STATUS_STYLES,
} from "@/constants/auditSchedule";
import MonthStatusSquare from "./MonthStatusSquare";

/** Keterangan arti kotak warna strip 6 bulan */
export default function AuditStatusLegend() {
  return (
    <div className="flex flex-wrap gap-[18px] text-[13px] text-slate-600">
      {LEGEND_MONTH_STATUSES.map((status) => (
        <span key={status} className="flex items-center gap-2">
          <MonthStatusSquare status={status} size="sm" />
          {MONTH_STATUS_STYLES[status].label}
        </span>
      ))}
    </div>
  );
}
