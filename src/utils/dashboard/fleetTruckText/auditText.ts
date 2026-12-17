// src/utils/dashboard/fleetTruckText/auditText.ts
// Teks status audit bulanan
import type { MonthlyAuditRow } from "@/types/TireAuditScheduleView";
import { isMonthlyAuditOverdue } from "@/utils/auditSchedule";
import { formatDayMonth, formatWeekdayDayMonth } from "@/utils/dateLabels";
import type { ToneText } from "./toneText";

function getStepCount(audit: MonthlyAuditRow): string {
  const { doneCount, totalCount } = audit.tireStep;
  return `${doneCount ?? 0}/${totalCount ?? 0}`;
}

/** "Selesai 18 Des", "Ditunda s/d 7 Jan", "Cek ban 9/18", "Belum ada jadwal" */
export function getAuditCellText(
  audit: MonthlyAuditRow,
  today: string,
): ToneText {
  if (audit.isDone) {
    return {
      text: `Selesai ${formatDayMonth(audit.completedAt)}`,
      tone: "default",
    };
  }
  if (isMonthlyAuditOverdue(audit, today)) {
    return {
      text: `Lewat batas ${formatDayMonth(audit.dueDate)}`,
      tone: "danger",
    };
  }
  if (audit.isDispensed) {
    return {
      text: `Ditunda s/d ${formatDayMonth(audit.dueDate)}`,
      tone: "default",
    };
  }
  if (audit.tireStep.state === "PARTIAL") {
    return { text: `Cek ban ${getStepCount(audit)}`, tone: "default" };
  }
  if (audit.tireStep.state === "DONE") {
    return { text: "Cek ban selesai, BAP belum", tone: "default" };
  }
  if (audit.plannedDate) {
    return {
      text: `Jadwal ${formatDayMonth(audit.plannedDate)}`,
      tone: "default",
    };
  }
  return { text: "Belum ada jadwal", tone: "default" };
}

/** Kartu audit di modal: "Jadwal Selasa, 5 Jan · cek ban 0/18 · BAP belum" */
export function getAuditCardSub(audit: MonthlyAuditRow): string {
  const plan = audit.plannedDate
    ? `Jadwal ${formatWeekdayDayMonth(audit.plannedDate)}`
    : "Belum dijadwalkan";
  const bap = audit.bapStep.state === "DONE" ? "BAP selesai" : "BAP belum";
  if (audit.isDone) {
    return `Cek ban & BAP selesai · batas ${formatDayMonth(audit.dueDate)}`;
  }
  return [plan, `cek ban ${getStepCount(audit)}`, bap].join(" · ");
}
