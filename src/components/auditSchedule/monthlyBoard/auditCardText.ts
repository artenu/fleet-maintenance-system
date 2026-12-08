// src/components/auditSchedule/monthlyBoard/auditCardText.ts
// Teks baris jadwal & label langkah untuk kartu audit (fungsi murni)
import type {
  AuditStepProgress,
  MonthlyAuditNextAction,
  MonthlyAuditRow,
} from "@/types/TireAuditScheduleView";
import { isMonthlyAuditOverdue } from "@/utils/auditSchedule";
import {
  diffInDays,
  formatDayMonth,
  formatWeekdayDayMonth,
} from "@/utils/dateLabels";

export type ScheduleTone = "dark" | "muted" | "warning" | "danger";

export interface ScheduleText {
  text: string;
  tone: ScheduleTone;
  note: string | null;
}

export const SCHEDULE_TONE_CLASSES: Record<ScheduleTone, string> = {
  dark: "text-slate-900",
  muted: "text-slate-700",
  warning: "text-amber-700",
  danger: "text-rose-700",
};

/** "Cek ban 9/18" untuk progres sebagian, selain itu label polos */
export function getStepLabel(base: string, step: AuditStepProgress): string {
  if (step.state === "PARTIAL" && step.totalCount) {
    return `${base} ${step.doneCount}/${step.totalCount}`;
  }
  return base;
}

function getPlannedText(plannedDate: string, today: string): ScheduleText {
  const offset = diffInDays(today, plannedDate);
  const day = formatWeekdayDayMonth(plannedDate);
  if (offset < 0) {
    return { text: `Jadwal ${day} terlewat`, tone: "warning", note: null };
  }
  if (offset === 0) {
    return { text: `Jadwal hari ini, ${day}`, tone: "dark", note: null };
  }
  if (offset === 1) {
    return { text: `Jadwal besok, ${day}`, tone: "muted", note: null };
  }
  return { text: `Jadwal ${day}`, tone: "muted", note: null };
}

/** Baris jadwal di kartu: jadwal / belum ada jadwal / lewat batas + catatan dispensasi */
export function getScheduleText(
  row: MonthlyAuditRow,
  today: string,
  isCurrentMonth: boolean,
): ScheduleText {
  if (!isCurrentMonth) {
    return { text: "Tidak diaudit", tone: "danger", note: null };
  }
  const note = row.isDispensed
    ? `Ditunda sampai ${formatDayMonth(row.dueDate)}`
    : null;
  if (isMonthlyAuditOverdue(row, today)) {
    return {
      text: `Lewat batas ${row.daysDelay} hari`,
      tone: "danger",
      note: `Batas ${formatWeekdayDayMonth(row.dueDate)}`,
    };
  }
  if (!row.plannedDate) {
    return { text: "Belum ada jadwal", tone: "warning", note };
  }
  return { ...getPlannedText(row.plannedDate, today), note };
}

/** Label tombol aksi utama */
export function getActionLabel(
  action: MonthlyAuditNextAction,
  row: MonthlyAuditRow,
): string {
  switch (action) {
    case "DISPENSE":
      return "Beri dispensasi";
    case "PLAN":
      return "Atur jadwal";
    case "INSPECT_TIRES":
      return row.tireStep.state === "PARTIAL"
        ? "Lanjutkan cek ban"
        : "Mulai cek ban";
    case "FILL_BAP":
      return row.bapStep.state === "PARTIAL" ? "Lanjutkan BAP" : "Mulai BAP";
    default:
      return "";
  }
}
