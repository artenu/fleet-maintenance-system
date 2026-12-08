// src/utils/dashboard/fleetTruckText.ts
// Teks pendek untuk sel tabel & kartu modal detail truk
import type {
  FleetTruckRow,
  LatestVehicleInspection,
  TireIssue,
  TruckTireSummary,
} from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import type { MonthlyAuditRow } from "@/types/TireAuditScheduleView";
import type {
  ChassisTrailerAsset,
  TireAsset,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import { isMonthlyAuditOverdue } from "@/utils/auditSchedule";
import { formatDayMonth, formatWeekdayDayMonth } from "@/utils/dateLabels";
import { countReadyTiresBySize } from "./fleetStock";

export type TextTone = "default" | "muted" | "warning" | "danger";

export interface ToneText {
  text: string;
  tone: TextTone;
}

export const TEXT_TONE_CLASSES: Record<TextTone, string> = {
  default: "text-slate-700",
  muted: "text-slate-400",
  warning: "text-amber-700",
  danger: "text-red-700",
};

export interface TireBarSegments {
  ok: number;
  warning: number;
  danger: number;
  missing: number;
}

export function getTireBarSegments(tires: TruckTireSummary): TireBarSegments {
  const danger = tires.dangerIssues.length;
  const warning = tires.warningIssues.length;
  return {
    ok: tires.installedCount - danger - warning,
    warning,
    danger,
    missing: Math.max(0, tires.activeCount - tires.installedCount),
  };
}

/** "18 ban · semua baik", "18 ban · 1 berbahaya", "Belum ada ban" */
export function getTireCellText(tires: TruckTireSummary): ToneText {
  const count = `${tires.installedCount} ban`;
  if (tires.installedCount === 0) {
    return { text: "Belum ada ban", tone: "danger" };
  }
  if (tires.dangerIssues.length > 0) {
    return {
      text: `${count} · ${tires.dangerIssues.length} berbahaya`,
      tone: "danger",
    };
  }
  if (tires.installedCount < tires.activeCount) {
    return {
      text: `${tires.installedCount}/${tires.activeCount} ban · belum lengkap`,
      tone: "danger",
    };
  }
  if (tires.warningIssues.length > 0) {
    return {
      text: `${count} · ${tires.warningIssues.length} perlu dicek`,
      tone: "warning",
    };
  }
  return { text: `${count} · semua baik`, tone: "default" };
}

/** "Layak · 15 Des" / "Tidak layak · 27 Des" / "Belum ada BAP" */
export function getBapCellText(bap: LatestVehicleInspection | null): ToneText {
  if (!bap) {
    return { text: "Belum ada BAP", tone: "muted" };
  }
  const date = formatDayMonth(bap.inspectedAt);
  return bap.isFitForDispatch
    ? { text: `Layak · ${date}`, tone: "default" }
    : { text: `Tidak layak · ${date}`, tone: "danger" };
}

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

/** "B 9055 UEK · menarik CHS-009 (20 ft)" */
export function getTruckSubtitle(
  truck: TruckFleetTireItem,
  chassis: ChassisTrailerAsset | null,
): string {
  if (!chassis) {
    return `${truck.plateNumber} · tanpa sasis (bobtail)`;
  }
  const length = chassis.lengthCategory === "20FT" ? "20 ft" : "40 ft";
  return `${truck.plateNumber} · menarik ${chassis.chassisCode} (${length})`;
}

/** Judul kartu "Ban terpasang" */
export function getTireCardTitle(tires: TruckTireSummary): ToneText {
  if (tires.installedCount === 0) {
    return { text: "Belum ada ban", tone: "danger" };
  }
  if (tires.dangerIssues.length > 0) {
    return { text: `${tires.dangerIssues.length} berbahaya`, tone: "danger" };
  }
  if (tires.installedCount < tires.activeCount) {
    return { text: "Belum lengkap", tone: "danger" };
  }
  if (tires.warningIssues.length > 0) {
    return {
      text: `${tires.warningIssues.length} perlu dicek`,
      tone: "warning",
    };
  }
  return { text: "Semua baik", tone: "default" };
}

function describeIssueLine(issue: TireIssue): string {
  const inspected = issue.tire.lastInspectionDate
    ? `, inspeksi ${formatDayMonth(issue.tire.lastInspectionDate)}`
    : "";
  return `${issue.position} · ${issue.tire.serialNumber} · ${issue.problem}${inspected}`;
}

/** Keterangan kartu ban: masalah utama, atau jumlah ban */
export function getTireCardSub(tires: TruckTireSummary): string {
  const first = tires.dangerIssues[0] ?? tires.warningIssues[0];
  if (first) {
    return describeIssueLine(first);
  }
  if (tires.installedCount < tires.activeCount) {
    return `${tires.installedCount} dari ${tires.activeCount} posisi terisi`;
  }
  return `${tires.installedCount} ban terpasang`;
}

/** "+ 8 ban sasis CHS-009: semua baik" */
export function getChassisTireNote(
  truck: TruckFleetTireItem,
  tires: TruckTireSummary,
  chassis: ChassisTrailerAsset | null,
): string | null {
  if (!chassis) {
    return null;
  }
  const chassisCount = truck.tires.filter((t) =>
    t.currentPosition.startsWith("C"),
  ).length;
  const issues = [...tires.dangerIssues, ...tires.warningIssues].filter((i) =>
    i.position.startsWith("C"),
  );
  const status =
    issues.length > 0 ? `${issues.length} perlu perhatian` : "semua baik";
  return `+ ${chassisCount} ban sasis ${chassis.chassisCode}: ${status}`;
}

export function getBapCardTitle(bap: LatestVehicleInspection | null): ToneText {
  if (!bap) {
    return { text: "Belum ada BAP", tone: "muted" };
  }
  return bap.isFitForDispatch
    ? { text: "Layak jalan", tone: "default" }
    : { text: "Tidak layak jalan", tone: "danger" };
}

export function getBapCardSub(bap: LatestVehicleInspection | null): string {
  if (!bap) {
    return "Surveyor belum membuat BAP untuk truk ini";
  }
  const defects = bap.mainDefect
    ? `${bap.totalDefects} kerusakan (${bap.mainDefect})`
    : `${bap.totalDefects} kerusakan`;
  return [
    formatWeekdayDayMonth(bap.inspectedAt),
    bap.inspectionNumber,
    defects,
  ].join(" · ");
}

export interface TruckNotice {
  tone: "danger" | "warning";
  title: string;
  text: string;
}

function getSpareStockText(
  tire: TireAsset,
  warehouseTires: TireAsset[],
): string {
  const ready = countReadyTiresBySize(warehouseTires, tire.size);
  return ready > 0
    ? `Stok gudang tersedia ${ready} ban siap pakai ukuran ${tire.size}.`
    : `Stok gudang ukuran ${tire.size} kosong.`;
}

/** Kotak merah/kuning di bawah kartu: apa yang harus dilakukan sebelum jalan */
export function getTruckNotice(
  row: FleetTruckRow,
  warehouseTires: TireAsset[],
): TruckNotice | null {
  const { tires, bap, readiness } = row;
  if (readiness.status === "UNFIT") {
    if (tires.dangerIssues.length > 0) {
      const positions = tires.dangerIssues.map((i) => i.position).join(", ");
      return {
        tone: "danger",
        title: "Tidak boleh jalan:",
        text: `ganti ban ${positions} dulu. ${getSpareStockText(tires.dangerIssues[0].tire, warehouseTires)}`,
      };
    }
    if (tires.installedCount < tires.activeCount) {
      return {
        tone: "danger",
        title: "Tidak boleh jalan:",
        text: "pasang ban di semua posisi roda dulu.",
      };
    }
    return {
      tone: "danger",
      title: "Tidak boleh jalan:",
      text: `perbaiki temuan BAP (${bap?.mainDefect ?? "kerusakan"}) dulu, lalu buat BAP baru.`,
    };
  }
  if (readiness.status === "CHECK") {
    const positions = tires.warningIssues.map((i) => i.position).join(", ");
    return {
      tone: "warning",
      title: "Boleh jalan,",
      text: `tapi cek ban ${positions} secepatnya.`,
    };
  }
  return null;
}
