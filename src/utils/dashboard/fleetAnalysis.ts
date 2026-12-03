// src/utils/dashboard/fleetAnalysis.ts
import type {
  TruckFleetTireItem,
  ChassisTrailerAsset,
} from "@/types/TireManagement/tires";
import type {
  FleetAnalysisItem,
  FleetFilterTab,
  FleetHealthSummaryStats,
} from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import { getAuditStatus } from "../auditSchedule";
import {
  getActiveWheelPositions,
  getCriticalSlots,
  getInstalledActiveTires,
} from "../tireManagement/wheelLayout";

/**
 * Menghitung analisis kesehatan & kelaikan jalan seluruh armada truk dan gandengan sasis.
 * Menggunakan helper wheelLayout & tireCalculations agar konsisten 1:1 dengan Digital Twin.
 */
export function calculateFleetAnalysis(
  truckList: TruckFleetTireItem[],
  chassisList: ChassisTrailerAsset[],
): FleetAnalysisItem[] {
  return truckList.map((truck) => {
    const attachedChassis = chassisList.find(
      (c) => c.attachedHeadId === truck.id,
    );
    const isBobtail = !attachedChassis;
    const effectiveChassisType = attachedChassis?.type || truck.chassisType;

    const tires = truck.tires || [];
    const activePositions = getActiveWheelPositions(
      isBobtail,
      effectiveChassisType,
    );
    const installedActiveTires = getInstalledActiveTires(
      tires,
      activePositions,
    );
    const criticalSlots = getCriticalSlots(
      tires,
      activePositions,
      truck.currentOdometer,
    );

    const minPercent =
      installedActiveTires.length > 0
        ? Math.min(
            ...installedActiveTires.map((t) => t.lastInspectionPercent ?? 100),
          )
        : 0;

    const isAuditOverdue = getAuditStatus(truck.auditSchedule) === "OVERDUE";

    const hasNoTires = tires.length === 0;
    const isTiresIncomplete =
      !hasNoTires && installedActiveTires.length < activePositions.length;

    // Konsisten dengan Digital Twin: GROUNDED jika belum ada ban, ada ban kritis, atau slot gandar aktif belum lengkap
    const isGrounded =
      hasNoTires || criticalSlots.length > 0 || isTiresIncomplete;

    return {
      truck,
      attachedChassis,
      tiresCount: installedActiveTires.length,
      criticalTiresCount: criticalSlots.length,
      minPercent,
      isAuditOverdue,
      isGrounded,
    };
  });
}

/**
 * Memfilter daftar analisis armada berdasarkan pencarian teks dan tab status kelaikan.
 * Pure function: deterministic and unit-testable.
 */
export function filterFleetAnalysis(
  fleetAnalysis: FleetAnalysisItem[],
  searchQuery: string,
  statusFilter: FleetFilterTab,
): FleetAnalysisItem[] {
  const query = searchQuery.trim().toLowerCase();

  return fleetAnalysis.filter((item) => {
    const matchesSearch =
      !query ||
      item.truck.unitCode.toLowerCase().includes(query) ||
      item.truck.plateNumber.toLowerCase().includes(query) ||
      item.truck.driver.toLowerCase().includes(query) ||
      (item.attachedChassis?.chassisCode || "").toLowerCase().includes(query);

    if (!matchesSearch) {
      return false;
    }

    if (statusFilter === "FIT") {
      return !item.isGrounded;
    }
    if (statusFilter === "GROUNDED") {
      return item.isGrounded;
    }
    if (statusFilter === "BOBTAIL") {
      return !item.attachedChassis;
    }
    return true;
  });
}

/**
 * Menghitung agregat ringkasan KPI untuk metrik dashboard global pool.
 * Pure function: menghasilkan data ringkasan eksekutif pool.
 */
export function calculateFleetSummaryStats(
  fleetAnalysis: FleetAnalysisItem[],
  totalTrucks: number,
  chassisList: ChassisTrailerAsset[],
): FleetHealthSummaryStats {
  const fitCount = fleetAnalysis.filter((f) => !f.isGrounded).length;
  const groundedCount = fleetAnalysis.filter((f) => f.isGrounded).length;
  const overdueAuditsCount = fleetAnalysis.filter(
    (f) => f.isAuditOverdue,
  ).length;

  const totalChassis = chassisList.length;
  const attachedChassisCount = chassisList.filter(
    (c) => c.status === "ATTACHED",
  ).length;
  const standbyChassisCount = chassisList.filter(
    (c) => c.status === "STANDALONE_POOL",
  ).length;

  return {
    totalTrucks,
    fitCount,
    groundedCount,
    overdueAuditsCount,
    totalChassis,
    attachedChassisCount,
    standbyChassisCount,
  };
}
