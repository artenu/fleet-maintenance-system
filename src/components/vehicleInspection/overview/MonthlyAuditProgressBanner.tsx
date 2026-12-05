// src/components/vehicleInspection/overview/MonthlyAuditProgressBanner.tsx
import { CalendarClock, Disc } from "lucide-react";
import { Badge, Button } from "@/components/common";
import { AUDIT_STATUS_CONFIGS } from "@/constants/auditSchedule";
import type { MonthlyAuditProgressBannerProps } from "@/types/VehicleInspection";
import { getAuditStatus } from "@/utils/auditSchedule";

/**
 * Strip status integrasi audit bulanan 2-in-1 (Inspeksi Ban + Form BAP) untuk unit terpilih
 */
export default function MonthlyAuditProgressBanner({
  truck,
  onNavigateToTireInspection,
  onNavigateToScheduling,
}: MonthlyAuditProgressBannerProps) {
  if (!truck) {
    return null;
  }

  const auditStatus = getAuditStatus(truck.auditSchedule);
  const auditConfig = AUDIT_STATUS_CONFIGS[auditStatus];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs">
      <div className="flex flex-wrap items-center gap-2.5">
        <CalendarClock size={16} className="text-amber-700 shrink-0" />
        <span className="font-bold text-slate-800">
          Progres Audit Bulanan {truck.unitCode}:
        </span>
        <Badge variant={auditConfig.badgeVariant} pulse={auditConfig.pulse}>
          {auditConfig.label}
        </Badge>
        <span className="text-[11px] font-bold text-slate-700">
          Ban {truck.auditSchedule.tireInspectionCompletedAt ? "✔" : "⏳"} • Form
          BAP {truck.auditSchedule.vehicleInspectionCompletedAt ? "✔" : "⏳"}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {onNavigateToTireInspection && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            icon={Disc}
            onClick={() => onNavigateToTireInspection(truck.id)}
            className="text-[11px] bg-white">
            Cek Ban Unit Ini
          </Button>
        )}
        {onNavigateToScheduling && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            icon={CalendarClock}
            onClick={onNavigateToScheduling}
            className="text-[11px] bg-white">
            Lihat Jadwal Audit
          </Button>
        )}
      </div>
    </div>
  );
}
