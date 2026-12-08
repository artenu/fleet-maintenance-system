// src/components/auditSchedule/unitHistory/unitHistoryText.ts
// Teks ringkas untuk tabel & modal Historical Unit (fungsi murni)
import type {
  AuditMonthEntry,
  UnitAuditCompliance,
} from "@/types/TireAuditScheduleView";
import {
  formatDayMonth,
  formatWeekdayDayMonth,
  getMonthLabel,
} from "@/utils/dateLabels";
import { getStepLabel } from "../monthlyBoard/auditCardText";

/** 4.5 ➔ "4,5 hari" */
export function formatDelayDays(days: number): string {
  return `${String(days).replace(".", ",")} hari`;
}

/** Sub-teks kolom "Bulan ini" */
export function getCurrentAuditSubText(item: UnitAuditCompliance): string {
  const row = item.current;
  switch (item.currentState) {
    case "DONE":
      return formatDayMonth(row.completedAt);
    case "OVERDUE":
      return `batas ${formatDayMonth(row.dueDate)}`;
    case "DISPENSED":
      return `sampai ${formatDayMonth(row.dueDate)}`;
    case "IN_PROGRESS":
      return row.tireStep.state !== "DONE"
        ? getStepLabel("cek ban", row.tireStep)
        : getStepLabel("BAP", row.bapStep);
    default:
      return row.plannedDate
        ? `jadwal ${formatDayMonth(row.plannedDate)}`
        : "belum ada jadwal";
  }
}

/** Judul satu bulan di timeline */
export function getMonthEntryTitle(entry: AuditMonthEntry): string {
  const row = entry.row;
  if (!row) {
    return "Belum ada data audit";
  }
  const doneDay = formatWeekdayDayMonth(row.completedAt);
  switch (entry.status) {
    case "ON_TIME":
      return `Selesai tepat waktu · ${doneDay}`;
    case "DISPENSED":
      return `Selesai dengan dispensasi · ${doneDay}`;
    case "LATE":
      return `Selesai terlambat ${row.daysDelay} hari · ${doneDay}`;
    case "MISSED":
      return `Tidak diaudit sampai batas ${formatDayMonth(row.dueDate)}`;
    default:
      return row.isDispensed
        ? `Ditunda sampai ${formatDayMonth(row.dueDate)}`
        : `Berjalan · batas ${formatWeekdayDayMonth(row.dueDate)}`;
  }
}

/** Baris keterangan: surveyor, nomor BAP, alasan dispensasi */
export function getMonthEntryMeta(entry: AuditMonthEntry): string {
  const row = entry.row;
  if (!row) {
    return "Truk belum terdaftar di jadwal audit bulan ini.";
  }
  const parts = [`Surveyor ${row.surveyorName}`];
  if (row.vehicleInspectionId) {
    parts.push(row.vehicleInspectionId);
  }
  if (row.dispensationReason) {
    parts.push(`Alasan: ${row.dispensationReason}`);
  }
  return parts.join(" · ");
}

/** Kalimat peringatan untuk truk kurang terkontrol */
export function getAttentionText(item: UnitAuditCompliance): string {
  const notOnTime = item.closedMonthCount - item.onTimeCount;
  return `${notOnTime} dari ${item.closedMonthCount} bulan terakhir tidak tepat waktu. Pastikan audit ${getMonthLabel(item.current.monthKey)} selesai sebelum ${formatDayMonth(item.current.dueDate)}.`;
}
