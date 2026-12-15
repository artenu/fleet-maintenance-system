// src/utils/apiAdapters/auditAdapter.ts
// DTO audit bulanan BE ➔ model FE (MonthlyAuditRow, UnitAuditCompliance) — fungsi murni
import type {
  AuditVehicleRefDto,
  ComplianceItemDto,
  ComplianceMonthDto,
  MonthlyAuditDto,
} from "@/types/apiDtos";
import type {
  AuditMonthEntry,
  AuditStepProgress,
  MonthlyAuditRow,
  UnitAuditCompliance,
} from "@/types/TireAuditScheduleView";
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";
import { getCurrentAuditState } from "@/utils/auditSchedule";
import { getMonthEnd } from "@/utils/dateLabels";
import { toDateOnly } from "./tireAdapter";

export type TruckLookup = Map<string, TruckFleetTireItem>;

const TODO_STEP: AuditStepProgress = {
  state: "TODO",
  doneCount: null,
  totalCount: null,
};

/** Truk minimal jika data truk lengkap belum tersedia (hanya kode & nopol) */
export function toTruckStub(vehicle: AuditVehicleRefDto): TruckFleetTireItem {
  return {
    id: vehicle.id,
    unitCode: vehicle.unitCode,
    plateNumber: vehicle.plateNumber,
    brand: "-",
    driver: "-",
    capacity: "20FT",
    chassisType: "2_AXLE",
    currentOdometer: 0,
    lastIotSync: "",
    auditSchedule: {
      period: "",
      lastAuditDate: null,
      nextAuditSchedule: null,
      surveyorName: "-",
    },
    tires: [],
  };
}

function findTruck(
  vehicle: AuditVehicleRefDto,
  trucks: TruckLookup,
): TruckFleetTireItem {
  return trucks.get(vehicle.id) ?? toTruckStub(vehicle);
}

function getTireStep(audit: MonthlyAuditDto): AuditStepProgress {
  const { inspectedCount, totalCount } = audit.tireProgress;
  if (audit.tireInspectionCompletedAt) {
    return { state: "DONE", doneCount: totalCount, totalCount };
  }
  if (inspectedCount > 0) {
    return { state: "PARTIAL", doneCount: inspectedCount, totalCount };
  }
  return { ...TODO_STEP, totalCount };
}

function getBapStep(audit: MonthlyAuditDto): AuditStepProgress {
  if (audit.vehicleInspectionCompletedAt) {
    return { state: "DONE", doneCount: null, totalCount: null };
  }
  if (audit.bap) {
    return {
      state: "PARTIAL",
      doneCount: audit.bap.filledItemCount,
      totalCount: audit.bap.totalItemCount,
    };
  }
  return TODO_STEP;
}

export function toMonthlyAuditRow(
  audit: MonthlyAuditDto,
  trucks: TruckLookup,
): MonthlyAuditRow {
  const completedAt = toDateOnly(audit.completedAt);
  const isDispensed = audit.rescheduleCount > 0;
  return {
    truck: findTruck(audit.vehicle, trucks),
    monthKey: audit.periodMonth.slice(0, 7),
    tireStep: getTireStep(audit),
    bapStep: getBapStep(audit),
    isDone: completedAt !== null,
    completedAt,
    dueDate: audit.effectiveDueDate,
    isDispensed,
    dispensationReason: isDispensed ? audit.rescheduleReason : null,
    plannedDate: toDateOnly(audit.plannedDate),
    rescheduleCount: audit.rescheduleCount,
    daysDelay: audit.daysDelay,
    isOnTime: audit.isOnTime,
    surveyorName: audit.surveyorName ?? "-",
    vehicleInspectionId: audit.vehicleInspectionId,
    auditId: audit.id,
  };
}

/** Baris ringkas bulan lampau dari strip kepatuhan (tanpa rincian langkah) */
function toArchivedRow(
  month: ComplianceMonthDto,
  truck: TruckFleetTireItem,
): MonthlyAuditRow {
  const completedAt = toDateOnly(month.completedOn);
  const step: AuditStepProgress = completedAt
    ? { state: "DONE", doneCount: null, totalCount: null }
    : TODO_STEP;
  return {
    truck,
    monthKey: month.period,
    tireStep: step,
    bapStep: step,
    isDone: completedAt !== null,
    completedAt,
    dueDate: month.effectiveDueDate ?? getMonthEnd(month.period),
    isDispensed: month.rescheduleCount > 0,
    dispensationReason: null,
    plannedDate: null,
    rescheduleCount: month.rescheduleCount,
    daysDelay: month.daysDelay,
    isOnTime: month.status === "ON_TIME",
    surveyorName: "-",
    vehicleInspectionId: null,
  };
}

function toMonthEntry(
  month: ComplianceMonthDto,
  truck: TruckFleetTireItem,
  current: MonthlyAuditRow | null,
): AuditMonthEntry {
  if (month.status === "NO_DATA") {
    return { monthKey: month.period, status: "NO_DATA", row: null };
  }
  const row =
    current && current.monthKey === month.period
      ? current
      : toArchivedRow(month, truck);
  return { monthKey: month.period, status: month.status, row };
}

/** Kepatuhan satu truk; baris bulan berjalan diambil dari GET /monthly-audits */
export function toUnitCompliance(
  item: ComplianceItemDto,
  trucks: TruckLookup,
  currentRows: Map<string, MonthlyAuditRow>,
  currentMonthKey: string,
  today: string,
): UnitAuditCompliance {
  const truck = findTruck(item.vehicle, trucks);
  const current =
    currentRows.get(item.vehicle.id) ??
    toArchivedRow(
      {
        period: currentMonthKey,
        status: "CURRENT",
        completedOn: null,
        effectiveDueDate: null,
        daysDelay: 0,
        rescheduleCount: 0,
      },
      truck,
    );
  const months = item.months.map((m) => toMonthEntry(m, truck, current));
  return {
    truck,
    months,
    closedMonthCount: item.totalCycles,
    onTimeCount: item.onTimeCount,
    onTimeRatePercent: item.totalCycles > 0 ? item.onTimeRatePercent : null,
    tier: item.tier,
    dispensationCount: item.totalReschedules,
    avgDelayDays: item.avgDelayDays,
    missedCount: months.filter((m) => m.status === "MISSED").length,
    current,
    currentState: getCurrentAuditState(current, today),
  };
}
