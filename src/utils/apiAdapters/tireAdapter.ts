// src/utils/apiAdapters/tireAdapter.ts
// DTO ban BE ➔ model FE (TireAsset, TireLifecycleEvent, TireLifecycleRecord) — fungsi murni
import type { TireDto, TireEventDto, UnitRefDto } from "@/types/apiDtos";
import type {
  TireLifecycleEvent,
  TireLifecycleRecord,
} from "@/types/TireLifecycleView";
import type {
  RetreadCycleKey,
  TireAsset,
  TirePunctureByCycle,
  WheelPosition,
} from "@/types/TireManagement/tires";
import { compareEventsAsc } from "@/utils/tireDetail";

const RETREAD_CYCLES: ReadonlySet<string> = new Set(["R0", "R1", "R2", "R3"]);

function toOptionalNumber(value?: string | number | null): number | undefined {
  if (value === null || value === undefined || value === "") {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** "2026-12-05T00:00:00.000Z" / "2026-12-05" ➔ "2026-12-05" */
export function toDateOnly(value?: string | null): string | null {
  return value ? value.slice(0, 10) : null;
}

/** Posisi FE: roda, atau tempat (GUDANG / VULKANISIR / AFKIR) dari status siklus hidup */
function toFePosition(tire: TireDto): WheelPosition {
  if (tire.currentPosition) {
    return tire.currentPosition;
  }
  switch (tire.lifecycleStatus) {
    case "RETREAD":
      return "VULKANISIR";
    case "WAREHOUSE":
      return "GUDANG";
    default:
      return "AFKIR";
  }
}

function toPunctureByCycle(tire: TireDto): TirePunctureByCycle {
  const raw = tire.punctureByCycle as Record<string, unknown>;
  const result: TirePunctureByCycle = {};
  Object.entries(raw).forEach(([cycle, count]) => {
    if (RETREAD_CYCLES.has(cycle) && typeof count === "number") {
      result[cycle as RetreadCycleKey] = count;
    }
  });
  return result;
}

/**
 * Odometer pasang yang membuat km tempuh FE = km tempuh BE
 * (ban sasis dihitung BE dari odometer sasis, FE dari odometer truk).
 */
function toInstallOdometer(tire: TireDto, unitOdometerKm: number): number {
  if (tire.evaluation) {
    return Math.max(0, unitOdometerKm - tire.evaluation.kmElapsed);
  }
  return tire.mountedOdometerKm ?? unitOdometerKm;
}

/** Ban baru (R0) tanpa ukuran dianggap 100%; hasil vulkanisir harus diinspeksi ulang */
function getConditionState(tire: TireDto): TireAsset["conditionState"] {
  if (tire.lastPhysicalPercent !== null || tire.retreadStatus === "R0") {
    return undefined;
  }
  return tire.retreadStatus === "AFKIR" ? "UNKNOWN" : "NEEDS_INSPECTION";
}

/** Km seumur hidup = pemasangan yang sudah selesai + pemasangan sekarang */
function getLifetimeKm(tire: TireDto): number {
  return tire.accumulatedKm + (tire.evaluation?.kmElapsed ?? 0);
}

export interface TireAssetContext {
  vehicleId?: string | null; // truk pemakai (ban sasis ikut truk penggandeng)
  unitOdometerKm?: number;
}

export function toTireAsset(
  tire: TireDto,
  context: TireAssetContext = {},
): TireAsset {
  const odometer = context.unitOdometerKm ?? 0;
  return {
    id: tire.id,
    serialNumber: tire.serialNumber,
    brand: tire.brand.name,
    size: tire.size ?? "-",
    retreadStatus: tire.retreadStatus,
    currentVehicleId: context.vehicleId ?? tire.currentVehicle?.id ?? null,
    currentPosition: toFePosition(tire),
    installOdometer: toInstallOdometer(tire, odometer),
    lastInspectionPercent: tire.lastPhysicalPercent ?? 100,
    lastInspectionDate: toDateOnly(tire.lastInspectionDate),
    conditionState: getConditionState(tire),
    retreadOrder: tire.retreadOrder,
    isMechanicOverridden: tire.override !== null,
    overrideReason: tire.override?.reason,
    productionYear: tire.productionYear ?? undefined,
    purchaseDate: toDateOnly(tire.purchaseDate),
    purchasePrice: toOptionalNumber(tire.purchasePrice),
    supplierName: tire.supplierName ?? undefined,
    accumulatedKm: getLifetimeKm(tire),
    finalDisposition: tire.finalDisposition,
    disposedAt: toDateOnly(tire.disposedAt),
    disposalReason: tire.disposalReason ?? undefined,
    salePrice: toOptionalNumber(tire.salePrice),
    buyerName: tire.buyerName ?? undefined,
    saleRequestedAt: tire.saleRequestedAt,
    installDate: toDateOnly(tire.firstInstalledAt),
    warehouseEntryDate: toDateOnly(tire.warehouseEntryDate),
    expiryDate: tire.expiry.expiryDate,
    treadDepthMm: tire.lastTreadDepthMm ?? undefined,
    pressurePsi: tire.lastPressurePsi ?? undefined,
    punctureCount: tire.totalPunctures,
    punctureByCycle: toPunctureByCycle(tire),
  };
}

export function toLifecycleEvent(event: TireEventDto): TireLifecycleEvent {
  const cycle = event.retreadCycle;
  return {
    id: event.id,
    tireId: event.tireId,
    serialNumber: event.serialNumber,
    eventType: event.eventType,
    eventDate: event.eventDate.slice(0, 10),
    createdAt: event.createdAt,
    fromPosition: event.fromPosition,
    toPosition: event.toPosition,
    plateNumberSnapshot: event.plateNumberSnapshot,
    unitCodeSnapshot: event.unitCodeSnapshot,
    odometerKm: event.odometerKm ?? undefined,
    kmDelta: event.kmDelta ?? undefined,
    physicalPercent: event.physicalPercent ?? undefined,
    retreadStatusBefore: event.retreadStatusBefore ?? undefined,
    retreadStatusAfter: event.retreadStatusAfter ?? undefined,
    retreadCycle:
      cycle && RETREAD_CYCLES.has(cycle)
        ? (cycle as RetreadCycleKey)
        : undefined,
    amount: toOptionalNumber(event.amount),
    notes: event.notes ?? "",
    actorName: event.actorName ?? "-",
  };
}

function groupEventsByTire(
  events: TireLifecycleEvent[],
): Map<string, TireLifecycleEvent[]> {
  const grouped = new Map<string, TireLifecycleEvent[]>();
  events.forEach((event) => {
    grouped.set(event.tireId, [...(grouped.get(event.tireId) ?? []), event]);
  });
  grouped.forEach((list) => {
    list.sort(compareEventsAsc);
  });
  return grouped;
}

/** Unit pemakai sekarang: truk, atau truk yang menggandeng sasisnya */
function getCurrentUnit(
  tire: TireDto,
  headByChassisId: Map<string, UnitRefDto>,
): UnitRefDto | null {
  if (tire.currentVehicle) {
    return tire.currentVehicle;
  }
  if (tire.currentChassis) {
    return headByChassisId.get(tire.currentChassis.id) ?? tire.currentChassis;
  }
  return null;
}

function toLifecycleRecord(
  tire: TireDto,
  asset: TireAsset,
  events: TireLifecycleEvent[],
  unit: UnitRefDto | null,
): TireLifecycleRecord {
  const firstInstall = events.find((e) => e.eventType === "INSTALLED");
  const purchaseDate =
    asset.purchaseDate ??
    asset.warehouseEntryDate ??
    events[0]?.eventDate ??
    "";
  return {
    tireId: tire.id,
    serialNumber: tire.serialNumber,
    brand: asset.brand,
    brandTier: tire.brand.tier,
    size: asset.size,
    productionYear: tire.productionYear ?? Number(purchaseDate.slice(0, 4)),
    purchaseDate,
    purchasePrice: asset.purchasePrice,
    supplierName: asset.supplierName,
    initialPlateNumber: firstInstall?.plateNumberSnapshot ?? null,
    initialUnitCode: firstInstall?.unitCodeSnapshot ?? null,
    initialPosition: (firstInstall?.toPosition as WheelPosition | null) ?? null,
    initialPhysicalPercent: firstInstall?.physicalPercent ?? null,
    initialInstallDate: firstInstall?.eventDate ?? asset.installDate ?? null,
    currentLocationStatus: tire.lifecycleStatus,
    currentPlateNumber: unit?.plateNumber ?? null,
    currentUnitCode: unit?.code ?? null,
    currentPosition: asset.currentPosition,
    currentRetreadStatus: tire.retreadStatus,
    lastPhysicalPercent: asset.lastInspectionPercent,
    lastInspectionDate: asset.lastInspectionDate,
    accumulatedKm: getLifetimeKm(tire),
    totalPunctures: tire.totalPunctures,
    expiryDate: tire.expiry.expiryDate,
    finalDisposition: tire.finalDisposition,
    disposedAt: asset.disposedAt ?? null,
    disposalReason: tire.disposalReason,
    salePrice: asset.salePrice,
    buyerName: tire.buyerName,
    events,
    sourceTire: asset,
  };
}

/** Riwayat semua ban dari list ban + list event (sama dengan bentuk data mock) */
export function buildLifecycleRecords(
  tires: TireDto[],
  events: TireEventDto[],
  assetById: Map<string, TireAsset>,
  headByChassisId: Map<string, UnitRefDto>,
): TireLifecycleRecord[] {
  const eventsByTire = groupEventsByTire(events.map(toLifecycleEvent));
  return tires.map((tire) =>
    toLifecycleRecord(
      tire,
      assetById.get(tire.id) ?? toTireAsset(tire),
      eventsByTire.get(tire.id) ?? [],
      getCurrentUnit(tire, headByChassisId),
    ),
  );
}
