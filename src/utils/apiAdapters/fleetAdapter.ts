// src/utils/apiAdapters/fleetAdapter.ts
// GET /dashboard/fleet + semua ban + semua event ➔ bentuk data yang sama dengan layer mock
import { toChassisType } from "./chassisTypeAdapter";
import type {
  DashboardTruckDto,
  FleetDashboardDto,
  LatestBapDto,
  MonthlyAuditDto,
  TireDto,
  TireEventDto,
  UnitRefDto,
} from "@/types/apiDtos";
import type { LatestVehicleInspection } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";
import type {
  AuditSchedule,
  MonthlyAuditRow,
} from "@/types/TireAuditScheduleView";
import type {
  ChassisTrailerAsset,
  TireAsset,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import { toMonthlyAuditRow, type TruckLookup } from "./auditAdapter";
import { buildLifecycleRecords, toDateOnly, toTireAsset } from "./tireAdapter";

export interface FleetSnapshot {
  truckList: TruckFleetTireItem[];
  chassisList: ChassisTrailerAsset[];
  warehouseTires: TireAsset[];
  lifecycleRecords: TireLifecycleRecord[];
  inspections: LatestVehicleInspection[];
  auditRows: Map<string, MonthlyAuditRow>; // per truck id, bulan berjalan
}

const OFF_TRUCK_STATUSES = new Set([
  "WAREHOUSE",
  "RETREAD",
  "PENDING_DISPOSAL",
]);

/** "2026-12-01T09:05:45.494Z" ➔ "1 Des 2026, 16.05" */
function formatReadAt(readAt?: string | null): string {
  if (!readAt) {
    return "-";
  }
  return new Date(readAt).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getUnitOdometer(item: DashboardTruckDto): number {
  return (
    item.layout.vehicleOdometerKm ?? item.vehicle.latestOdometer?.readingKm ?? 0
  );
}

function toAuditSchedule(audit: MonthlyAuditDto | null): AuditSchedule {
  if (!audit) {
    return {
      period: "",
      lastAuditDate: null,
      nextAuditSchedule: null,
      surveyorName: "-",
    };
  }
  return {
    period: audit.periodMonth.slice(0, 7),
    lastAuditDate: toDateOnly(audit.completedAt),
    nextAuditSchedule: audit.effectiveDueDate,
    surveyorName: audit.surveyorName ?? "-",
    rescheduledTo: audit.rescheduledTo,
    rescheduleReason: audit.rescheduleReason,
    rescheduleCount: audit.rescheduleCount,
    tireInspectionCompletedAt: toDateOnly(audit.tireInspectionCompletedAt),
    vehicleInspectionCompletedAt: toDateOnly(
      audit.vehicleInspectionCompletedAt,
    ),
    vehicleInspectionId: audit.vehicleInspectionId,
    plannedDate: toDateOnly(audit.plannedDate),
  };
}

export function toFleetTruck(item: DashboardTruckDto): TruckFleetTireItem {
  const { vehicle, layout } = item;
  const odometer = getUnitOdometer(item);
  return {
    id: vehicle.id,
    unitCode: vehicle.unitCode,
    plateNumber: vehicle.plateNumber,
    brand: vehicle.brand ?? "-",
    driver: vehicle.defaultDriverName ?? "-",
    capacity:
      vehicle.currentChassis?.containerSize === "FT_40" ? "40FT" : "20FT",
    chassisType:
      toChassisType(vehicle.currentChassis?.axleConfig),
    currentOdometer: odometer,
    lastIotSync: formatReadAt(vehicle.latestOdometer?.readAt),
    odometerSource: vehicle.latestOdometer?.source,
    auditSchedule: toAuditSchedule(item.audit),
    tires: layout.slots
      .filter((slot) => slot.tire !== null)
      .map((slot) =>
        toTireAsset(slot.tire as TireDto, {
          vehicleId: vehicle.id,
          unitOdometerKm: odometer,
        }),
      ),
    operationalStatus: vehicle.operationalStatus,
  };
}

function toChassisAsset(item: DashboardTruckDto): ChassisTrailerAsset | null {
  const chassis = item.vehicle.currentChassis;
  if (!chassis) {
    return null;
  }
  return {
    id: chassis.id,
    chassisCode: chassis.chassisCode,
    type: toChassisType(chassis.axleConfig),
    lengthCategory: chassis.containerSize === "FT_40" ? "40FT" : "20FT",
    wheelCount: chassis.wheelCount,
    attachedHeadId: item.vehicle.id,
    status: "ATTACHED",
  };
}

function toLatestInspection(
  bap: LatestBapDto,
  truckId: string,
): LatestVehicleInspection {
  return {
    id: bap.id,
    truckId,
    inspectionNumber: bap.inspectionNumber,
    inspectedAt: bap.inspectedAt.slice(0, 10),
    isFitForDispatch: bap.fitness.isFitForDispatch,
    totalDefects: bap.fitness.totalDefects,
    mainDefect: bap.mainDefect,
    surveyorName: bap.verifierName ?? "-",
  };
}

function isPresent<T>(value: T | null): value is T {
  return value !== null;
}

/** Sasis ➔ truk penggandeng (ban sasis ditampilkan atas nama truknya) */
function getHeadByChassisId(trucks: DashboardTruckDto[]) {
  const heads = new Map<string, UnitRefDto>();
  trucks.forEach(({ vehicle }) => {
    if (vehicle.currentChassis) {
      heads.set(vehicle.currentChassis.id, {
        id: vehicle.id,
        code: vehicle.unitCode,
        plateNumber: vehicle.plateNumber,
      });
    }
  });
  return heads;
}

export function buildFleetSnapshot(
  dashboard: FleetDashboardDto,
  tires: TireDto[],
  events: TireEventDto[],
): FleetSnapshot {
  const truckList = dashboard.trucks.map(toFleetTruck);
  const trucks: TruckLookup = new Map(truckList.map((t) => [t.id, t]));
  const warehouseTires = tires
    .filter((tire) => OFF_TRUCK_STATUSES.has(tire.lifecycleStatus))
    .map((tire) => toTireAsset(tire));
  const assetById = new Map<string, TireAsset>(
    [...truckList.flatMap((t) => t.tires), ...warehouseTires].map((a) => [
      a.id,
      a,
    ]),
  );
  const auditRows = new Map<string, MonthlyAuditRow>();
  dashboard.trucks.forEach((item) => {
    if (item.audit) {
      auditRows.set(item.vehicle.id, toMonthlyAuditRow(item.audit, trucks));
    }
  });
  return {
    truckList,
    chassisList: dashboard.trucks.map(toChassisAsset).filter(isPresent),
    warehouseTires,
    lifecycleRecords: buildLifecycleRecords(
      tires,
      events,
      assetById,
      getHeadByChassisId(dashboard.trucks),
    ),
    inspections: dashboard.trucks
      .map((item) =>
        item.latestBap
          ? toLatestInspection(item.latestBap, item.vehicle.id)
          : null,
      )
      .filter(isPresent),
    auditRows,
  };
}
