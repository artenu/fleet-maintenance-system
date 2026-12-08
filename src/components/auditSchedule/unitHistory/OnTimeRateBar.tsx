// src/components/auditSchedule/unitHistory/OnTimeRateBar.tsx
import { COMPLIANCE_TIER_STYLES } from "@/constants/auditSchedule";
import type { AuditComplianceTier } from "@/types/TireAuditScheduleView";
import ComplianceTierBadge from "./ComplianceTierBadge";

interface OnTimeRateBarProps {
  percent: number | null;
  tier: AuditComplianceTier | null;
}

/** Persentase tepat waktu + label tingkat kontrol + bar */
export default function OnTimeRateBar({ percent, tier }: OnTimeRateBarProps) {
  const barClass = tier ? COMPLIANCE_TIER_STYLES[tier].barClassName : "";
  return (
    <div className="flex w-[190px] flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-[15px] text-slate-900">
          {percent === null ? "–" : `${percent}%`}
        </strong>
        <ComplianceTierBadge tier={tier} />
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-1.5 ${barClass}`}
          style={{ width: `${percent ?? 0}%` }}
        />
      </div>
    </div>
  );
}
