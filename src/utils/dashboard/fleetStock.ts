// src/utils/dashboard/fleetStock.ts
// Stok ban siap pakai vs kebutuhan 30 hari, kartu audit bulan ini
import type {
  FleetAuditSummary,
  FleetTruckRow,
  TireStockSummary,
} from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import type {
  TireAsset,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import { diffInDays, getMonthEnd } from "@/utils/dateLabels";
import { calculateTireExpiryInfo } from "@/utils/tireManagement/tireCalculations";

export interface ExpiringTire {
  tireId: string;
  serialNumber: string;
  expiryDate: string;
  isMounted: boolean;
}

/** Ban gudang yang bisa langsung dipasang */
export function getReadyWarehouseTires(
  warehouseTires: TireAsset[],
): TireAsset[] {
  return warehouseTires.filter(
    (t) => t.currentPosition === "GUDANG" && t.retreadStatus !== "AFKIR",
  );
}

function toExpiringTire(
  tire: TireAsset,
  isMounted: boolean,
): ExpiringTire | null {
  const expiry = calculateTireExpiryInfo(tire);
  if (!expiry.isExpiringSoon || !expiry.expiryDate) {
    return null;
  }
  return {
    tireId: tire.id,
    serialNumber: tire.serialNumber,
    expiryDate: expiry.expiryDate,
    isMounted,
  };
}

/** Ban terpasang + ban gudang yang habis masa pakai ≤ 30 hari, terdekat dulu */
export function getExpiringTires(
  truckList: TruckFleetTireItem[],
  warehouseTires: TireAsset[],
): ExpiringTire[] {
  const mounted = truckList.flatMap((truck) =>
    truck.tires.map((tire) => toExpiringTire(tire, true)),
  );
  const stored = getReadyWarehouseTires(warehouseTires).map((tire) =>
    toExpiringTire(tire, false),
  );
  return [...mounted, ...stored]
    .filter((t): t is ExpiringTire => t !== null)
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
}

/** Kebutuhan 30 hari = ban berbahaya + ban terpasang yang segera habis (tanpa dobel) */
export function buildTireStockSummary(
  warehouseTires: TireAsset[],
  rows: FleetTruckRow[],
  expiring: ExpiringTire[],
): TireStockSummary {
  const ready = getReadyWarehouseTires(warehouseTires);
  const dangerIds = new Set(
    rows.flatMap((row) => row.tires.dangerIssues.map((i) => i.tire.id)),
  );
  const expiringMounted = expiring.filter(
    (t) => t.isMounted && !dangerIds.has(t.tireId),
  ).length;
  const needCount = dangerIds.size + expiringMounted;
  const newCount = ready.filter((t) => t.retreadStatus === "R0").length;
  return {
    readyCount: ready.length,
    newCount,
    retreadCount: ready.length - newCount,
    dangerCount: dangerIds.size,
    expiringCount: expiringMounted,
    needCount,
    remaining: ready.length - needCount,
  };
}

/** Jumlah ban gudang siap pakai dengan ukuran yang sama */
export function countReadyTiresBySize(
  warehouseTires: TireAsset[],
  size: string,
): number {
  return getReadyWarehouseTires(warehouseTires).filter((t) => t.size === size)
    .length;
}

export function buildFleetAuditSummary(
  rows: FleetTruckRow[],
  monthKey: string,
  today: string,
): FleetAuditSummary {
  const dueDate = getMonthEnd(monthKey);
  return {
    monthKey,
    doneCount: rows.filter((row) => row.audit.isDone).length,
    totalCount: rows.length,
    dueDate,
    daysLeft: diffInDays(today, dueDate),
  };
}
