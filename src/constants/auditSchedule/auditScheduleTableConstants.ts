// BARU (gantikan baris 1–6)
import type {
  AuditHistorySortKey,
  AuditHistoryTableColumn,
  AuditScheduleSortKey,
  AuditScheduleTableColumn,
  ComplianceRankingSortKey,
  ComplianceRankingTableColumn,
  MonthlyAuditHistoryRecord,
  TruckAuditComplianceSummary,
} from "@/types/TireAuditScheduleView";
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";
import { getAuditStatus, getDaysUntilDue } from "@/utils/auditSchedule";

export const AUDIT_SCHEDULE_TABLE_COLUMNS: AuditScheduleTableColumn[] = [
  { key: "unit", label: "Kode & Plat", sortable: true },
  { key: "driver", label: "Driver", sortable: true },
  {
    key: "combinedAudit",
    label: "Audit Bulan Ini (Ban + BAP)",
    sortable: false,
  },
  { key: "lastAudit", label: "Audit Terakhir", sortable: true },
  { key: "dueDate", label: "Jatuh Tempo", sortable: true },
  { key: "status", label: "Status Kepatuhan", sortable: true },
  { key: "surveyor", label: "Surveyor", sortable: true },
  {
    key: "actions",
    label: "Aksi Kepala Mekanik",
    sortable: false,
    className: "text-right",
  },
];

export const AUDIT_SCHEDULE_SORT_COMPARATORS: Record<
  AuditScheduleSortKey,
  (a: TruckFleetTireItem, b: TruckFleetTireItem) => number
> = {
  unit: (a, b) => a.unitCode.localeCompare(b.unitCode),
  driver: (a, b) => a.driver.localeCompare(b.driver),
  lastAudit: (a, b) =>
    (a.auditSchedule.lastAuditDate ?? "").localeCompare(
      b.auditSchedule.lastAuditDate ?? "",
    ),
  dueDate: (a, b) =>
    (getDaysUntilDue(a.auditSchedule) ?? Number.MAX_SAFE_INTEGER) -
    (getDaysUntilDue(b.auditSchedule) ?? Number.MAX_SAFE_INTEGER),
  status: (a, b) =>
    getAuditStatus(a.auditSchedule).localeCompare(
      getAuditStatus(b.auditSchedule),
    ),
  surveyor: (a, b) =>
    a.auditSchedule.surveyorName.localeCompare(b.auditSchedule.surveyorName),
};

export const COMPLIANCE_RANKING_COLUMNS: ComplianceRankingTableColumn[] = [
  { key: "unit", label: "Unit & Plat Nomor", sortable: true },
  { key: "monthlyProgress", label: "Bulan Ini (Ban / BAP)", sortable: false },
  { key: "onTimeRate", label: "Skor Tepat Waktu", sortable: true },
  {
    key: "reschedules",
    label: "Dispensasi",
    sortable: true,
    className: "text-center",
  },
  {
    key: "avgDelay",
    label: "Rata-rata Telat",
    sortable: true,
    className: "text-center",
  },
  { key: "tier", label: "Tingkat Kontrol", sortable: true },
];

export const COMPLIANCE_RANKING_SORT_COMPARATORS: Record<
  ComplianceRankingSortKey,
  (a: TruckAuditComplianceSummary, b: TruckAuditComplianceSummary) => number
> = {
  unit: (a, b) => a.truck.unitCode.localeCompare(b.truck.unitCode),
  onTimeRate: (a, b) => a.onTimeRatePercent - b.onTimeRatePercent,
  reschedules: (a, b) => a.totalReschedules - b.totalReschedules,
  avgDelay: (a, b) => a.avgDelayDays - b.avgDelayDays,
  tier: (a, b) => a.tier.localeCompare(b.tier),
};

export const AUDIT_HISTORY_TABLE_COLUMNS: AuditHistoryTableColumn[] = [
  { key: "period", label: "Periode", sortable: true },
  { key: "unit", label: "Unit & Plat", sortable: true },
  { key: "tireStatus", label: "Inspeksi Ban", sortable: false },
  { key: "bapStatus", label: "Form Surveyor (BAP)", sortable: false },
  { key: "dueDate", label: "Jatuh Tempo", sortable: true },
  { key: "delay", label: "Status Ketepatan", sortable: true },
  { key: "surveyor", label: "Surveyor PIC", sortable: true },
];

export const AUDIT_HISTORY_SORT_COMPARATORS: Record<
  AuditHistorySortKey,
  (a: MonthlyAuditHistoryRecord, b: MonthlyAuditHistoryRecord) => number
> = {
  period: (a, b) => a.periodMonth.localeCompare(b.periodMonth),
  unit: (a, b) => a.unitCode.localeCompare(b.unitCode),
  dueDate: (a, b) => a.dueDate.localeCompare(b.dueDate),
  delay: (a, b) => a.daysDelay - b.daysDelay,
  surveyor: (a, b) => a.surveyorName.localeCompare(b.surveyorName),
};
