// src/utils/dashboard/fleetActions.ts
// "Perlu tindakan": daftar pendek, mendesak dulu, satu tombol per baris
import { AUDIT_DUE_SOON_DAYS } from "@/constants/dashboard";
import type {
  DashboardAction,
  FleetTruckRow,
  TireIssue,
} from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";
import type { MonthlyAuditRow } from "@/types/TireAuditScheduleView";
import { isMonthlyAuditOverdue } from "@/utils/auditSchedule";
import { diffInDays, formatDayMonth } from "@/utils/dateLabels";
import { formatTireIssue } from "./fleetReadiness";
import type { ExpiringTire } from "./fleetStock";

/** "a · b · c +2 lainnya" */
function joinLimited(
  parts: string[],
  max: number,
  separator = " · ",
  moreLabel = "lainnya",
): string {
  const shown = parts.slice(0, max).join(separator);
  return parts.length > max
    ? `${shown}${separator}+${parts.length - max} ${moreLabel}`
    : shown;
}

/** Per truk: "TRK-005 · H2 kondisi 18%" */
function describeIssuesPerTruck(
  rows: FleetTruckRow[],
  pick: (row: FleetTruckRow) => TireIssue[],
): string[] {
  return rows
    .filter((row) => pick(row).length > 0)
    .map((row) => {
      const issues = pick(row);
      const shown = issues.slice(0, 2).map(formatTireIssue).join(", ");
      const more = issues.length > 2 ? ` +${issues.length - 2}` : "";
      return `${row.truck.unitCode} · ${shown}${more}`;
    });
}

function firstTruckWith(
  rows: FleetTruckRow[],
  pick: (row: FleetTruckRow) => boolean,
): string {
  return rows.find(pick)?.truck.unitCode ?? "";
}

function dangerTireAction(rows: FleetTruckRow[]): DashboardAction | null {
  const count = rows.reduce((sum, r) => sum + r.tires.dangerIssues.length, 0);
  if (count === 0) {
    return null;
  }
  return {
    id: "danger-tires",
    urgency: "URGENT",
    tone: "danger",
    title: `${count} ban berbahaya, wajib diganti`,
    detail: joinLimited(
      describeIssuesPerTruck(rows, (r) => r.tires.dangerIssues),
      2,
      "; ",
      "truk lainnya",
    ),
    actionLabel: "Lihat ban",
    target: {
      kind: "TRUCK",
      unitCode: firstTruckWith(rows, (r) => r.tires.dangerIssues.length > 0),
    },
  };
}

function isMissingTires(row: FleetTruckRow): boolean {
  return (
    row.readiness.status !== "WORKSHOP" &&
    row.tires.installedCount < row.tires.activeCount
  );
}

function missingTireAction(rows: FleetTruckRow[]): DashboardAction | null {
  const missing = rows.filter(isMissingTires);
  if (missing.length === 0) {
    return null;
  }
  return {
    id: "missing-tires",
    urgency: "URGENT",
    tone: "danger",
    title: `${missing.length} truk bannya belum lengkap`,
    detail: joinLimited(
      missing.map(
        (r) =>
          `${r.truck.unitCode} · ${r.tires.installedCount} dari ${r.tires.activeCount} posisi terisi`,
      ),
      2,
      "; ",
      "truk lainnya",
    ),
    actionLabel: "Pasang ban",
    target: { kind: "TRUCK", unitCode: missing[0].truck.unitCode },
  };
}

function unfitBapAction(rows: FleetTruckRow[]): DashboardAction | null {
  const unfit = rows.filter((r) => r.bap && !r.bap.isFitForDispatch);
  if (unfit.length === 0) {
    return null;
  }
  const first = unfit[0];
  const detail = [
    first.truck.unitCode,
    first.bap?.mainDefect ?? `${first.bap?.totalDefects ?? 0} kerusakan`,
    first.bap?.inspectionNumber ?? "",
  ].join(" · ");
  return {
    id: "unfit-bap",
    urgency: "URGENT",
    tone: "danger",
    title: `${unfit.length} truk tidak layak jalan (BAP)`,
    detail:
      unfit.length > 1 ? `${detail} +${unfit.length - 1} lainnya` : detail,
    actionLabel: "Lihat BAP",
    target: { kind: "BAP", unitCode: first.truck.unitCode },
  };
}

/** Langkah audit yang belum: "cek ban & BAP belum", "BAP belum dibuat" */
function getMissingStepsText(audit: MonthlyAuditRow): string {
  const tireDone = audit.tireStep.state === "DONE";
  const bapDone = audit.bapStep.state === "DONE";
  if (!tireDone && !bapDone) {
    return "cek ban & BAP belum";
  }
  return tireDone ? "BAP belum dibuat" : "cek ban belum selesai";
}

function overdueAuditAction(
  rows: FleetTruckRow[],
  today: string,
): DashboardAction | null {
  const overdue = rows.filter((r) => isMonthlyAuditOverdue(r.audit, today));
  if (overdue.length === 0) {
    return null;
  }
  return {
    id: "overdue-audits",
    urgency: "URGENT",
    tone: "danger",
    title: `${overdue.length} audit lewat batas`,
    detail: joinLimited(
      overdue.map(
        (r) =>
          `${r.truck.unitCode} · batas ${formatDayMonth(r.audit.dueDate)}, ${getMissingStepsText(r.audit)}`,
      ),
      2,
      "; ",
      "truk lainnya",
    ),
    actionLabel: "Buka jadwal",
    target: { kind: "AUDIT" },
  };
}

function expiringTireAction(expiring: ExpiringTire[]): DashboardAction | null {
  if (expiring.length === 0) {
    return null;
  }
  return {
    id: "expiring-tires",
    urgency: "WEEK",
    tone: "warning",
    title: `${expiring.length} ban habis masa pakai ≤ 30 hari`,
    detail: joinLimited(
      expiring.map(
        (t) => `${t.serialNumber} (${formatDayMonth(t.expiryDate)})`,
      ),
      3,
    ),
    actionLabel: "Lihat ban",
    target: { kind: "TIRES" },
  };
}

/** Ban perlu dicek, kecuali yang sudah masuk "habis masa pakai" */
function pickCheckIssues(row: FleetTruckRow): TireIssue[] {
  return row.tires.warningIssues.filter((issue) => issue.kind !== "EXPIRY");
}

function checkTireAction(rows: FleetTruckRow[]): DashboardAction | null {
  const count = rows.reduce((sum, r) => sum + pickCheckIssues(r).length, 0);
  if (count === 0) {
    return null;
  }
  return {
    id: "check-tires",
    urgency: "WEEK",
    tone: "warning",
    title: `${count} ban perlu dicek`,
    detail: joinLimited(
      describeIssuesPerTruck(rows, pickCheckIssues),
      2,
      "; ",
      "truk lainnya",
    ),
    actionLabel: "Lihat ban",
    target: {
      kind: "TRUCK",
      unitCode: firstTruckWith(rows, (r) => pickCheckIssues(r).length > 0),
    },
  };
}

function dueSoonAuditAction(
  rows: FleetTruckRow[],
  today: string,
): DashboardAction | null {
  const dueSoon = rows.filter((r) => {
    const daysLeft = diffInDays(today, r.audit.dueDate);
    return !r.audit.isDone && daysLeft >= 0 && daysLeft <= AUDIT_DUE_SOON_DAYS;
  });
  if (dueSoon.length === 0) {
    return null;
  }
  const unplanned = dueSoon.filter((r) => !r.audit.plannedDate);
  const title =
    unplanned.length > 0
      ? `${dueSoon.length} audit mendekati batas, ${unplanned.length} belum terjadwal`
      : `${dueSoon.length} audit mendekati batas`;
  const parts = [`Batas ${formatDayMonth(dueSoon[0].audit.dueDate)}`];
  if (unplanned.length > 0) {
    parts.push(
      `${unplanned.map((r) => r.truck.unitCode).join(", ")} belum ada jadwal`,
    );
  }
  return {
    id: "due-soon-audits",
    urgency: "WEEK",
    tone: "warning",
    title,
    detail: parts.join(" · "),
    actionLabel: "Buka jadwal",
    target: { kind: "AUDIT" },
  };
}

function pendingDisposalAction(
  records: TireLifecycleRecord[],
): DashboardAction | null {
  const pending = records.filter(
    (r) => r.currentLocationStatus === "PENDING_DISPOSAL",
  );
  if (pending.length === 0) {
    return null;
  }
  return {
    id: "pending-disposal",
    urgency: "WEEK",
    tone: "neutral",
    title: `${pending.length} ban menunggu status akhir`,
    detail: `${joinLimited(
      pending.map((r) => r.serialNumber),
      3,
      ", ",
    )} · di area afkir`,
    actionLabel: "Tetapkan",
    target: { kind: "TIRES" },
  };
}

function isAction(action: DashboardAction | null): action is DashboardAction {
  return action !== null;
}

/** Semua tindakan, urut dari yang paling berbahaya */
export function buildDashboardActions(
  rows: FleetTruckRow[],
  expiring: ExpiringTire[],
  records: TireLifecycleRecord[],
  today: string,
): DashboardAction[] {
  return [
    dangerTireAction(rows),
    missingTireAction(rows),
    unfitBapAction(rows),
    overdueAuditAction(rows, today),
    expiringTireAction(expiring),
    checkTireAction(rows),
    dueSoonAuditAction(rows, today),
    pendingDisposalAction(records),
  ].filter(isAction);
}
