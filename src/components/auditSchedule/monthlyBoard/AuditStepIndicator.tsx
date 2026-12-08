// src/components/auditSchedule/monthlyBoard/AuditStepIndicator.tsx
import type { AuditStepState } from "@/types/TireAuditScheduleView";

interface AuditStepIndicatorProps {
  state: AuditStepState;
  label: string;
}

const STEP_STYLES: Record<
  AuditStepState,
  { symbol: string; className: string }
> = {
  DONE: {
    symbol: "✓",
    className: "bg-emerald-600 text-white border-emerald-600",
  },
  PARTIAL: {
    symbol: "½",
    className: "bg-amber-50 text-amber-800 border-amber-500",
  },
  TODO: { symbol: "", className: "bg-white text-slate-400 border-slate-400" },
};

/** Satu langkah audit: ✓ selesai, ½ sebagian, ○ belum */
export default function AuditStepIndicator({
  state,
  label,
}: AuditStepIndicatorProps) {
  const style = STEP_STYLES[state];
  return (
    <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
      <span
        aria-hidden="true"
        className={`inline-flex h-[22px] w-[22px] items-center justify-center rounded-full border-2 text-xs font-extrabold ${style.className}`}
      >
        {style.symbol}
      </span>
      {label}
    </span>
  );
}
