// src/utils/dashboard/fleetTruckText/bapText.ts
// Teks hasil BAP terakhir
import type { LatestVehicleInspection } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import { formatDayMonth, formatWeekdayDayMonth } from "@/utils/dateLabels";
import type { ToneText } from "./toneText";

/** "2 kerusakan (lampu rem rusak berat)" / "aki 2 rusak berat" / "0 kerusakan" */
export function getBapDefectText(
  bap: Pick<LatestVehicleInspection, "totalDefects" | "mainDefect">,
): string {
  if (!bap.mainDefect) {
    return `${bap.totalDefects} kerusakan`;
  }
  // aki tidak dihitung sebagai item checklist
  return bap.totalDefects > 0
    ? `${bap.totalDefects} kerusakan (${bap.mainDefect})`
    : bap.mainDefect;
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
  return [
    formatWeekdayDayMonth(bap.inspectedAt),
    bap.inspectionNumber,
    getBapDefectText(bap),
  ].join(" · ");
}
