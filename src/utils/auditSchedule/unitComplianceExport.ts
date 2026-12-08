// src/utils/auditSchedule/unitComplianceExport.ts
// Baris "Unduh Excel" Historical Unit
import {
  COMPLIANCE_TIER_STYLES,
  CURRENT_AUDIT_STYLES,
  MONTH_STATUS_STYLES,
} from "@/constants/auditSchedule";
import type { UnitAuditCompliance } from "@/types/TireAuditScheduleView";
import type { CsvCell } from "@/utils/exportCsv";
import { getMonthLabel } from "@/utils/dateLabels";

export function getUnitComplianceExportHeaders(monthKeys: string[]): string[] {
  return [
    "Truk",
    "Nopol",
    "Tepat waktu (%)",
    "Tingkat kontrol",
    ...monthKeys.map(getMonthLabel),
    "Dispensasi",
    "Rata-rata telat (hari)",
    "Bulan ini",
  ];
}

export function buildUnitComplianceExportRows(
  items: UnitAuditCompliance[],
): CsvCell[][] {
  return items.map((item) => [
    item.truck.unitCode,
    item.truck.plateNumber,
    item.onTimeRatePercent ?? "",
    item.tier ? COMPLIANCE_TIER_STYLES[item.tier].label : "Belum ada data",
    ...item.months.map((m) => MONTH_STATUS_STYLES[m.status].label),
    item.dispensationCount,
    item.avgDelayDays,
    CURRENT_AUDIT_STYLES[item.currentState].label,
  ]);
}
