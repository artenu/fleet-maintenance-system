// src/utils/auditSchedule/monthlyAudit.ts
// Audit per bulan kalender (selaras BE `monthly_audits`): fungsi murni tanpa React
import type {
  AuditSchedule,
  AuditStepProgress,
  MonthlyAuditHistoryRecord,
  MonthlyAuditNextAction,
  MonthlyAuditPermissions,
  MonthlyAuditRow,
} from "@/types/TireAuditScheduleView";
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";
import {
  ALL_WHEEL_POSITIONS,
  getInstalledActiveTires,
} from "@/utils/tireManagement/wheelLayout";
import { addDays } from "./auditSchedule";
import {
  diffInDays,
  getMonthEnd,
  getMonthStart,
  getWeekdayName,
  isInMonth,
} from "@/utils/dateLabels";

const DONE_STEP = (total: number | null): AuditStepProgress => ({
  state: "DONE",
  doneCount: total,
  totalCount: total,
});

const TODO_STEP: AuditStepProgress = {
  state: "TODO",
  doneCount: null,
  totalCount: null,
};

/** Tanggal dispensasi berlaku untuk bulan ini jika melewati akhir bulan (maks. 1 bulan) */
function getDispensationDate(
  schedule: AuditSchedule,
  monthKey: string,
): string | null {
  const monthEnd = getMonthEnd(monthKey);
  const extended = schedule.rescheduledTo;
  if (!extended || extended <= monthEnd) {
    return null;
  }
  return diffInDays(monthEnd, extended) <= 31 ? extended : null;
}

/** Batas audit efektif bulan ini: akhir bulan atau tanggal dispensasi */
export function getMonthlyDueDate(
  schedule: AuditSchedule,
  monthKey: string,
): string {
  return getDispensationDate(schedule, monthKey) ?? getMonthEnd(monthKey);
}

/** Progres cek ban: semua ban terpasang (tanpa S1) diinspeksi di bulan ini */
export function getTireStepProgress(
  truck: TruckFleetTireItem,
  monthKey: string,
): AuditStepProgress {
  const mounted = getInstalledActiveTires(truck.tires, ALL_WHEEL_POSITIONS);
  const total = mounted.length > 0 ? mounted.length : null;
  if (isInMonth(truck.auditSchedule.tireInspectionCompletedAt, monthKey)) {
    return DONE_STEP(total);
  }
  const inspected = mounted.filter((tire) =>
    isInMonth(tire.lastInspectionDate, monthKey),
  ).length;
  if (inspected === 0) {
    return { ...TODO_STEP, totalCount: total };
  }
  return { state: "PARTIAL", doneCount: inspected, totalCount: total };
}

/** Progres BAP surveyor bulan ini (mock belum punya draft ➔ selesai / belum) */
export function getBapStepProgress(
  schedule: AuditSchedule,
  monthKey: string,
): AuditStepProgress {
  return isInMonth(schedule.vehicleInspectionCompletedAt, monthKey)
    ? DONE_STEP(null)
    : TODO_STEP;
}

/** Tanggal selesai = langkah terakhir yang selesai (jika keduanya selesai) */
function getCompletionDate(
  schedule: AuditSchedule,
  tireStep: AuditStepProgress,
  bapStep: AuditStepProgress,
): string | null {
  if (tireStep.state !== "DONE" || bapStep.state !== "DONE") {
    return null;
  }
  const tireDate = schedule.tireInspectionCompletedAt ?? "";
  const bapDate = schedule.vehicleInspectionCompletedAt ?? "";
  return tireDate > bapDate ? tireDate : bapDate;
}

/** Hari terlambat: selesai setelah batas, atau belum selesai dan batas sudah lewat */
function getDaysDelay(
  completedAt: string | null,
  dueDate: string,
  today: string,
): number {
  const reference = completedAt ?? today;
  return Math.max(0, diffInDays(dueDate, reference));
}

/** Rencana hari audit berlaku jika jatuh di antara awal bulan dan batas audit */
function getPlannedDateForMonth(
  schedule: AuditSchedule,
  monthKey: string,
  dueDate: string,
): string | null {
  const planned = schedule.plannedDate;
  if (!planned || planned < getMonthStart(monthKey) || planned > dueDate) {
    return null;
  }
  return planned;
}

/** Baris audit bulan berjalan dihitung dari status truk saat ini */
function buildLiveMonthlyAuditRow(
  truck: TruckFleetTireItem,
  monthKey: string,
  today: string,
): MonthlyAuditRow {
  const schedule = truck.auditSchedule;
  const tireStep = getTireStepProgress(truck, monthKey);
  const bapStep = getBapStepProgress(schedule, monthKey);
  const completedAt = getCompletionDate(schedule, tireStep, bapStep);
  const dueDate = getMonthlyDueDate(schedule, monthKey);
  const isDispensed = getDispensationDate(schedule, monthKey) !== null;
  const daysDelay = getDaysDelay(completedAt, dueDate, today);

  return {
    truck,
    monthKey,
    tireStep,
    bapStep,
    isDone: completedAt !== null,
    completedAt,
    dueDate,
    isDispensed,
    dispensationReason: isDispensed ? (schedule.rescheduleReason ?? null) : null,
    plannedDate: getPlannedDateForMonth(schedule, monthKey, dueDate),
    rescheduleCount: isDispensed ? (schedule.rescheduleCount ?? 1) : 0,
    daysDelay,
    isOnTime: completedAt !== null && !isDispensed && daysDelay === 0,
    surveyorName: schedule.surveyorName,
    vehicleInspectionId: isInMonth(schedule.vehicleInspectionCompletedAt, monthKey)
      ? (schedule.vehicleInspectionId ?? null)
      : null,
  };
}

/** Baris audit bulan lampau dari arsip riwayat bulanan */
function buildArchivedMonthlyAuditRow(
  truck: TruckFleetTireItem,
  record: MonthlyAuditHistoryRecord,
): MonthlyAuditRow {
  return {
    truck,
    monthKey: record.periodMonth,
    tireStep: record.tireInspectionCompletedAt ? DONE_STEP(null) : TODO_STEP,
    bapStep: record.vehicleInspectionCompletedAt ? DONE_STEP(null) : TODO_STEP,
    isDone: record.completedAt !== null,
    completedAt: record.completedAt,
    dueDate: record.dueDate,
    isDispensed: record.rescheduleCount > 0,
    dispensationReason: null,
    plannedDate: null,
    rescheduleCount: record.rescheduleCount,
    daysDelay: record.daysDelay,
    isOnTime: record.isOnTime,
    surveyorName: record.surveyorName,
    vehicleInspectionId: null,
  };
}

/** Satu baris audit untuk satu truk pada bulan tertentu */
export function buildMonthlyAuditRow(
  truck: TruckFleetTireItem,
  monthKey: string,
  archive: MonthlyAuditHistoryRecord[],
  today: string,
): MonthlyAuditRow {
  const record = archive.find(
    (r) => r.truckId === truck.id && r.periodMonth === monthKey,
  );
  return record
    ? buildArchivedMonthlyAuditRow(truck, record)
    : buildLiveMonthlyAuditRow(truck, monthKey, today);
}

/** Audit belum selesai dan batasnya sudah lewat */
export function isMonthlyAuditOverdue(
  row: MonthlyAuditRow,
  today: string,
): boolean {
  return !row.isDone && today > row.dueDate;
}

/** Satu aksi utama per truk sesuai langkah berikutnya dan hak akses */
export function getNextAuditAction(
  row: MonthlyAuditRow,
  today: string,
  permissions: MonthlyAuditPermissions,
): MonthlyAuditNextAction {
  if (row.isDone) {
    return "NONE";
  }
  if (isMonthlyAuditOverdue(row, today)) {
    return permissions.canRescheduleAudit ? "DISPENSE" : "NONE";
  }
  if (!row.plannedDate && permissions.canRescheduleAudit) {
    return "PLAN";
  }
  if (row.tireStep.state !== "DONE" && permissions.canInspectTires) {
    return "INSPECT_TIRES";
  }
  if (row.bapStep.state !== "DONE" && permissions.canSubmitBap) {
    return "FILL_BAP";
  }
  return "NONE";
}

export interface PlannableDay {
  date: string;
  label: string;
}

/** Label pilihan hari: "Hari ini", "Besok", lalu "Rabu 30" */
function getPlannableDayLabel(date: string, today: string): string {
  const offset = diffInDays(today, date);
  if (offset === 0) {
    return "Hari ini";
  }
  if (offset === 1) {
    return "Besok";
  }
  return `${getWeekdayName(date)} ${Number(date.slice(8, 10))}`;
}

/** Pilihan hari audit dari hari ini sampai batas audit (maks. `limit` hari) */
export function getPlannableDays(
  today: string,
  dueDate: string,
  limit = 5,
): PlannableDay[] {
  const span = diffInDays(today, dueDate);
  if (span < 0) {
    return [];
  }
  const count = Math.min(span + 1, limit);
  return Array.from({ length: count }, (_, index) => {
    const date = addDays(today, index);
    return { date, label: getPlannableDayLabel(date, today) };
  });
}

/** Jumlah unit yang auditnya belum selesai dan sudah lewat batas */
export function countLateAudits(rows: Map<string, MonthlyAuditRow>): number {
  return [...rows.values()].filter((row) => !row.isDone && row.daysDelay > 0)
    .length;
}
