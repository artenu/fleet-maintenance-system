// src/utils/auditSchedule/unitCompliance.ts
// Kepatuhan audit per truk (Historical Unit) — fungsi murni
import type {
  AuditComplianceTier,
  AuditMonthEntry,
  AuditMonthStatus,
  CurrentAuditState,
  MonthlyAuditHistoryRecord,
  MonthlyAuditRow,
  UnitAuditCompliance,
} from "@/types/TireAuditScheduleView";
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";
import { buildMonthlyAuditRow, isMonthlyAuditOverdue } from "./monthlyAudit";

const CLOSED_STATUSES: ReadonlySet<AuditMonthStatus> = new Set([
  "ON_TIME",
  "DISPENSED",
  "LATE",
  "MISSED",
]);

/** Status satu bulan dari baris audit */
export function getAuditMonthStatus(
  row: MonthlyAuditRow,
  today: string,
): AuditMonthStatus {
  if (row.isDone) {
    if (row.isDispensed) {
      return "DISPENSED";
    }
    return row.daysDelay > 0 ? "LATE" : "ON_TIME";
  }
  return today > row.dueDate ? "MISSED" : "CURRENT";
}

/** Bulan terakhir yang tercakup arsip mock (sebelum itu = belum terdaftar jika tanpa catatan) */
function getLastArchivedMonth(archive: MonthlyAuditHistoryRecord[]): string {
  return archive.reduce(
    (max, r) => (r.periodMonth > max ? r.periodMonth : max),
    "",
  );
}

/** Strip status per bulan untuk satu truk */
export function buildAuditMonthEntries(
  truck: TruckFleetTireItem,
  monthKeys: string[],
  archive: MonthlyAuditHistoryRecord[],
  today: string,
): AuditMonthEntry[] {
  const lastArchived = getLastArchivedMonth(archive);
  return monthKeys.map((monthKey) => {
    const hasRecord = archive.some(
      (r) => r.truckId === truck.id && r.periodMonth === monthKey,
    );
    if (!hasRecord && monthKey <= lastArchived) {
      return { monthKey, status: "NO_DATA", row: null };
    }
    const row = buildMonthlyAuditRow(truck, monthKey, archive, today);
    return { monthKey, status: getAuditMonthStatus(row, today), row };
  });
}

/** ≥80% terkontrol baik, ≥50% cukup, selain itu kurang */
export function getComplianceTier(
  onTimeRatePercent: number | null,
): AuditComplianceTier | null {
  if (onTimeRatePercent === null) {
    return null;
  }
  if (onTimeRatePercent >= 80) {
    return "TERKONTROL_BAIK";
  }
  if (onTimeRatePercent >= 50) {
    return "CUKUP_TERKONTROL";
  }
  return "KURANG_TERKONTROL";
}

/** Keadaan audit bulan berjalan (kolom "Bulan ini") */
export function getCurrentAuditState(
  row: MonthlyAuditRow,
  today: string,
): CurrentAuditState {
  if (row.isDone) {
    return "DONE";
  }
  if (isMonthlyAuditOverdue(row, today)) {
    return "OVERDUE";
  }
  if (row.isDispensed) {
    return "DISPENSED";
  }
  const started =
    row.tireStep.state !== "TODO" || row.bapStep.state !== "TODO";
  return started ? "IN_PROGRESS" : "NOT_STARTED";
}

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

/** Ringkasan kepatuhan satu truk dari strip bulanan */
export function buildUnitAuditCompliance(
  truck: TruckFleetTireItem,
  monthKeys: string[],
  archive: MonthlyAuditHistoryRecord[],
  today: string,
): UnitAuditCompliance {
  const months = buildAuditMonthEntries(truck, monthKeys, archive, today);
  const closed = months.filter((m) => CLOSED_STATUSES.has(m.status));
  const onTimeCount = closed.filter((m) => m.status === "ON_TIME").length;
  const onTimeRatePercent =
    closed.length > 0 ? Math.round((onTimeCount / closed.length) * 100) : null;
  const rows = months
    .map((m) => m.row)
    .filter((row): row is MonthlyAuditRow => row !== null);
  const totalDelay = closed.reduce((sum, m) => sum + (m.row?.daysDelay ?? 0), 0);
  const currentKey = monthKeys[monthKeys.length - 1];
  const current = buildMonthlyAuditRow(truck, currentKey, archive, today);

  return {
    truck,
    months,
    closedMonthCount: closed.length,
    onTimeCount,
    onTimeRatePercent,
    tier: getComplianceTier(onTimeRatePercent),
    dispensationCount: rows.reduce((sum, row) => sum + row.rescheduleCount, 0),
    avgDelayDays:
      closed.length > 0 ? roundOneDecimal(totalDelay / closed.length) : 0,
    missedCount: closed.filter((m) => m.status === "MISSED").length,
    current,
    currentState: getCurrentAuditState(current, today),
  };
}

/** Urutan "paling perlu perhatian dulu": skor terendah, lalu telat terbanyak */
export function compareComplianceWorstFirst(
  a: UnitAuditCompliance,
  b: UnitAuditCompliance,
): number {
  const aRate = a.onTimeRatePercent ?? 101;
  const bRate = b.onTimeRatePercent ?? 101;
  if (aRate !== bRate) {
    return aRate - bRate;
  }
  if (a.avgDelayDays !== b.avgDelayDays) {
    return b.avgDelayDays - a.avgDelayDays;
  }
  return a.truck.unitCode.localeCompare(b.truck.unitCode);
}
