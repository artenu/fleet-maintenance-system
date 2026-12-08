// src/components/dashboard/MonthlyAuditCard.tsx
import { ArrowRight } from "lucide-react";
import { Card } from "@/components/common";
import { AUDIT_DUE_SOON_DAYS } from "@/constants/dashboard";
import type { FleetAuditSummary } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import { formatWeekdayDayMonth, getMonthLabel } from "@/utils/dateLabels";

function getDaysLeftText(daysLeft: number): string {
  if (daysLeft < 0) {
    return "sudah lewat";
  }
  return daysLeft === 0 ? "hari ini" : `${daysLeft} hari lagi`;
}

/** Kartu "Audit <Bulan>": x/n selesai, batas akhir bulan */
export default function MonthlyAuditCard({
  audit,
  onOpenSchedule,
}: {
  audit: FleetAuditSummary;
  onOpenSchedule: () => void;
}) {
  const percent =
    audit.totalCount > 0 ? (audit.doneCount / audit.totalCount) * 100 : 0;
  const isNear = audit.daysLeft <= AUDIT_DUE_SOON_DAYS;
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-base font-extrabold text-slate-900">
        Audit {getMonthLabel(audit.monthKey).split(" ")[0]}
      </h2>
      <div className="flex items-baseline gap-2">
        <strong className="text-3xl font-extrabold text-slate-900">
          {audit.doneCount} / {audit.totalCount}
        </strong>
        <span className="text-sm text-slate-500">truk selesai</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-emerald-600"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-sm text-slate-700">
        Batas{" "}
        <strong className={isNear ? "text-amber-700" : "text-slate-900"}>
          {formatWeekdayDayMonth(audit.dueDate)} (
          {getDaysLeftText(audit.daysLeft)})
        </strong>
      </span>
      <button
        type="button"
        onClick={onOpenSchedule}
        className="inline-flex w-fit cursor-pointer items-center gap-1 text-sm font-bold text-blue-700 hover:underline"
      >
        Buka Jadwal Audit
        <ArrowRight size={14} />
      </button>
    </Card>
  );
}
