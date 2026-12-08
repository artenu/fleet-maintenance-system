// src/components/auditSchedule/unitHistory/ComplianceTierBadge.tsx
import { COMPLIANCE_TIER_STYLES } from "@/constants/auditSchedule";
import type { AuditComplianceTier } from "@/types/TireAuditScheduleView";

interface ComplianceTierBadgeProps {
  tier: AuditComplianceTier | null;
}

/** Label tingkat kontrol: Kurang / Cukup / Terkontrol baik */
export default function ComplianceTierBadge({ tier }: ComplianceTierBadgeProps) {
  if (!tier) {
    return (
      <span className="inline-flex h-6 items-center rounded-full bg-slate-100 px-2.5 text-xs font-bold text-slate-500">
        Belum ada data
      </span>
    );
  }
  const style = COMPLIANCE_TIER_STYLES[tier];
  return (
    <span
      className={`inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-extrabold ${style.badgeClassName}`}>
      <span className={`h-[7px] w-[7px] rounded-full ${style.dotClassName}`} />
      {style.label}
    </span>
  );
}
