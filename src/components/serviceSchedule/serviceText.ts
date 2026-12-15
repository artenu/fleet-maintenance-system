// src/components/serviceSchedule/serviceText.ts
import type { ServiceDueDto } from "@/types/apiDtos";
import { formatDayMonthYear } from "@/utils/dateLabels";

const KM = new Intl.NumberFormat("id-ID");

/** "Lewat 1.200 KM" / "Sisa 800 KM · 20 hari" / "Belum ada catatan servis" */
export function describeDue(due: ServiceDueDto): string {
  if (due.status === "NO_RECORD") {
    return due.lastDone ? "KM truk belum tercatat" : "Belum ada catatan servis";
  }
  const parts: string[] = [];
  if (due.kmRemaining !== null) {
    parts.push(
      due.kmRemaining < 0
        ? `lewat ${KM.format(Math.abs(due.kmRemaining))} KM`
        : `sisa ${KM.format(due.kmRemaining)} KM`,
    );
  }
  if (due.daysRemaining !== null) {
    parts.push(
      due.daysRemaining < 0
        ? `lewat ${Math.abs(due.daysRemaining)} hari`
        : `sisa ${due.daysRemaining} hari`,
    );
  }
  const text = parts.join(" · ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "Berikutnya 111.000 KM / 20 Nov 2027" */
export function describeNext(due: ServiceDueDto): string {
  const parts = [
    due.nextDueKm !== null ? `${KM.format(due.nextDueKm)} KM` : null,
    due.nextDueDate ? formatDayMonthYear(due.nextDueDate) : null,
  ].filter(Boolean);
  return parts.length > 0 ? `Berikutnya ${parts.join(" / ")}` : "";
}

export function describeInterval(due: ServiceDueDto): string {
  const parts = [
    due.plan.intervalKm ? `${KM.format(due.plan.intervalKm)} KM` : null,
    due.plan.intervalMonths ? `${due.plan.intervalMonths} bulan` : null,
  ].filter(Boolean);
  return parts.length > 0 ? `Tiap ${parts.join(" / ")}` : "";
}

export const formatKm = (value: number | null): string =>
  value === null ? "-" : `${KM.format(value)} KM`;
