// src/utils/dashboard/fleetReadiness.ts
// Status hari ini per truk: Siap jalan / Perlu dicek / Tidak layak jalan / Di bengkel
import { TIRE_THRESHOLDS } from "@/constants/truck/tireRules";
import type {
  LatestVehicleInspection,
  TireIssue,
  TireIssueKind,
  TireIssueLevel,
  TruckReadinessResult,
  TruckTireSummary,
} from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import type {
  ChassisTrailerAsset,
  TruckFleetTireItem,
  WheelPosition,
  WheelSlotEvaluation,
} from "@/types/TireManagement/tires";
import { formatDayMonth } from "@/utils/dateLabels";
import {
  calculateTireExpiryInfo,
  evaluateWheelSlot,
  getTotalPunctureCount,
} from "@/utils/tireManagement/tireCalculations";
import {
  getActiveWheelPositions,
  getInstalledActiveTires,
} from "@/utils/tireManagement/wheelLayout";

const HEAD_WHEELS: WheelPosition[] = ["H1", "H2", "H3", "H4", "H5", "H6"];

type IssueProblem = { kind: TireIssueKind; problem: string };

/** Alasan berbahaya (urut prioritas, sama dengan aturan Digital Twin) */
function getDangerProblem(slot: WheelSlotEvaluation): IssueProblem {
  const tire = slot.tire;
  if (!tire) {
    return { kind: "RULE", problem: "kosong" };
  }
  if (tire.lastInspectionPercent < TIRE_THRESHOLDS.CRITICAL_PHYSICAL_PERCENT) {
    return {
      kind: "CONDITION",
      problem: `kondisi ${tire.lastInspectionPercent}%`,
    };
  }
  if (slot.kmElapsed >= slot.maxAllowedKm) {
    return { kind: "KM", problem: "lewat batas km" };
  }
  if (tire.retreadStatus === "AFKIR") {
    return { kind: "RETREAD", problem: "ban afkir" };
  }
  const punctures = getTotalPunctureCount(tire);
  if (punctures >= TIRE_THRESHOLDS.MAX_PUNCTURE_BEFORE_AFKIR) {
    return { kind: "PUNCTURE", problem: `${punctures}× tambal` };
  }
  if (calculateTireExpiryInfo(tire).isExpired) {
    return { kind: "EXPIRY", problem: "masa pakai habis" };
  }
  return { kind: "RETREAD", problem: `${tire.retreadStatus} di roda kemudi` };
}

/** Alasan perlu dicek (peringatan non-blokir) */
function getWarningProblem(slot: WheelSlotEvaluation): IssueProblem {
  const tire = slot.tire;
  if (!tire) {
    return { kind: "RULE", problem: "kosong" };
  }
  if (
    getTotalPunctureCount(tire) ===
    TIRE_THRESHOLDS.MAX_PUNCTURE_BEFORE_AFKIR - 1
  ) {
    return { kind: "PUNCTURE", problem: "2× tambal" };
  }
  const expiry = calculateTireExpiryInfo(tire);
  if (expiry.isExpiringSoon && expiry.expiryDate) {
    return {
      kind: "EXPIRY",
      problem: `habis ${formatDayMonth(expiry.expiryDate)}`,
    };
  }
  if (slot.axleType === "steer" && tire.retreadStatus === "R1") {
    return { kind: "RETREAD", problem: "R1 di roda kemudi" };
  }
  if (tire.lastInspectionPercent <= TIRE_THRESHOLDS.WARNING_PHYSICAL_PERCENT) {
    return { kind: "CONDITION", problem: `${tire.lastInspectionPercent}%` };
  }
  return { kind: "KM", problem: `km ${Math.round(slot.wearPercentage)}%` };
}

function toIssue(
  slot: WheelSlotEvaluation,
  level: TireIssueLevel,
): TireIssue | null {
  if (!slot.tire) {
    return null;
  }
  const { kind, problem } =
    level === "DANGER" ? getDangerProblem(slot) : getWarningProblem(slot);
  return { position: slot.position, tire: slot.tire, level, kind, problem };
}

function isIssue(issue: TireIssue | null): issue is TireIssue {
  return issue !== null;
}

/** "H2 kondisi 18%" */
export function formatTireIssue(issue: TireIssue): string {
  return `${issue.position} ${issue.problem}`;
}

function getHeadStatus(
  slots: WheelSlotEvaluation[],
): TruckTireSummary["headStatus"] {
  const status: TruckTireSummary["headStatus"] = {};
  slots
    .filter((slot) => HEAD_WHEELS.includes(slot.position))
    .forEach((slot) => {
      if (slot.healthStatus === "CRITICAL") {
        status[slot.position] = "DANGER";
      } else if (slot.healthStatus === "WARNING") {
        status[slot.position] = "WARNING";
      } else {
        status[slot.position] = "OK";
      }
    });
  return status;
}

/** Evaluasi semua ban terpasang di posisi aktif (konsisten dengan Digital Twin) */
export function getTruckTireSummary(
  truck: TruckFleetTireItem,
  chassis: ChassisTrailerAsset | null,
): TruckTireSummary {
  const activePositions = getActiveWheelPositions(
    !chassis,
    chassis?.type ?? truck.chassisType,
  );
  const installed = getInstalledActiveTires(truck.tires, activePositions);
  const slots = installed.map((tire) =>
    evaluateWheelSlot(tire.currentPosition, tire, truck.currentOdometer),
  );
  return {
    activeCount: activePositions.length,
    installedCount: installed.length,
    headStatus: getHeadStatus(slots),
    dangerIssues: slots
      .filter((slot) => slot.healthStatus === "CRITICAL")
      .map((slot) => toIssue(slot, "DANGER"))
      .filter(isIssue),
    warningIssues: slots
      .filter((slot) => slot.healthStatus === "WARNING")
      .map((slot) => toIssue(slot, "WARNING"))
      .filter(isIssue),
  };
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function listIssues(issues: TireIssue[], max: number): string {
  const shown = issues.slice(0, max).map(formatTireIssue).join(", ");
  return issues.length > max ? `${shown} +${issues.length - max}` : shown;
}

function getDangerReadiness(issues: TireIssue[]): TruckReadinessResult {
  if (issues.length === 1) {
    const [issue] = issues;
    return {
      status: "UNFIT",
      reason: `Ban ${issue.position} berbahaya`,
      detail: `Ban ${issue.position} berbahaya (${issue.problem})`,
    };
  }
  return {
    status: "UNFIT",
    reason: `${issues.length} ban berbahaya`,
    detail: `${issues.length} ban berbahaya: ${listIssues(issues, 3)}`,
  };
}

/** Status hari ini: bengkel ➔ ban berbahaya ➔ ban kosong/kurang ➔ BAP tidak layak ➔ perlu dicek */
export function getTruckReadiness(
  truck: TruckFleetTireItem,
  tires: TruckTireSummary,
  bap: LatestVehicleInspection | null,
): TruckReadinessResult {
  if (truck.operationalStatus === "MAINTENANCE") {
    const since = truck.operationalStatusSince;
    return {
      status: "WORKSHOP",
      reason: since ? `Sejak ${formatDayMonth(since)}` : "Sedang diperbaiki",
      detail: since
        ? `Di bengkel sejak ${formatDayMonth(since)}`
        : "Sedang diperbaiki di bengkel",
    };
  }
  if (tires.dangerIssues.length > 0) {
    return getDangerReadiness(tires.dangerIssues);
  }
  if (tires.installedCount < tires.activeCount) {
    const text =
      tires.installedCount === 0
        ? "Belum ada ban terpasang"
        : `Ban belum lengkap (${tires.installedCount}/${tires.activeCount})`;
    return { status: "UNFIT", reason: text, detail: text };
  }
  if (bap && !bap.isFitForDispatch) {
    const defect = bap.mainDefect ?? `${bap.totalDefects} kerusakan`;
    return {
      status: "UNFIT",
      reason: `${capitalize(defect)} (BAP)`,
      detail: `BAP ${bap.inspectionNumber}: ${defect}`,
    };
  }
  if (tires.warningIssues.length > 0) {
    return {
      status: "CHECK",
      reason: listIssues(tires.warningIssues, 2),
      detail: `${tires.warningIssues.length} ban perlu dicek: ${listIssues(tires.warningIssues, 4)}`,
    };
  }
  return {
    status: "READY",
    reason: "",
    detail: "Semua ban baik dan BAP terakhir layak jalan",
  };
}
