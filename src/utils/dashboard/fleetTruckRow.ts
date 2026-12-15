// src/utils/dashboard/fleetTruckRow.ts
// Baris "Semua truk": gabungan ban, BAP terakhir, audit bulan ini, status hari ini
import { READINESS_SORT_RANK } from "@/constants/dashboard";
import type {
  FleetTruckRow,
  LatestVehicleInspection,
} from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import type {
  MonthlyAuditHistoryRecord,
  MonthlyAuditRow,
} from "@/types/TireAuditScheduleView";
import type {
  ChassisTrailerAsset,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import { buildMonthlyAuditRow } from "@/utils/auditSchedule";
import { getTruckReadiness, getTruckTireSummary } from "./fleetReadiness";

export interface FleetRowSources {
  chassisList: ChassisTrailerAsset[];
  inspections: LatestVehicleInspection[];
  auditArchive: MonthlyAuditHistoryRecord[];
  auditRows?: Map<string, MonthlyAuditRow>; // data BE: audit bulan ini per truk
  monthKey: string;
  today: string;
}

export function buildFleetTruckRow(
  truck: TruckFleetTireItem,
  sources: FleetRowSources,
): FleetTruckRow {
  const chassis =
    sources.chassisList.find((c) => c.attachedHeadId === truck.id) ?? null;
  const tires = getTruckTireSummary(truck, chassis);
  const bap = sources.inspections.find((b) => b.truckId === truck.id) ?? null;
  return {
    truck,
    chassis,
    tires,
    bap,
    audit:
      sources.auditRows?.get(truck.id) ??
      buildMonthlyAuditRow(
        truck,
        sources.monthKey,
        sources.auditArchive,
        sources.today,
      ),
    readiness: getTruckReadiness(truck, tires, bap),
  };
}

/** Paling berbahaya dulu, lalu kode truk */
export function compareFleetRows(a: FleetTruckRow, b: FleetTruckRow): number {
  const rankDiff =
    READINESS_SORT_RANK[a.readiness.status] -
    READINESS_SORT_RANK[b.readiness.status];
  if (rankDiff !== 0) {
    return rankDiff;
  }
  return a.truck.unitCode.localeCompare(b.truck.unitCode);
}

export function matchesFleetSearch(row: FleetTruckRow, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) {
    return true;
  }
  return [
    row.truck.unitCode,
    row.truck.plateNumber,
    row.truck.driver,
    row.chassis?.chassisCode ?? "",
  ].some((value) => value.toLowerCase().includes(q));
}
