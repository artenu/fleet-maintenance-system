// src/utils/dashboard/fleetTruckText/tireText.ts
// Teks kondisi ban: bar kesehatan, sel tabel, kartu modal
import type {
  TireIssue,
  TruckTireSummary,
} from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import type {
  ChassisTrailerAsset,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import { formatDayMonth } from "@/utils/dateLabels";
import type { ToneText } from "./toneText";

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
