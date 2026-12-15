// src/utils/tireOperations.ts
import type {
  TireAsset,
  WheelPosition,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import type { RotationResultPayload } from "@/types/DigitalTwinView/DigitalTwinViewTypes";
import { getAuditSequence } from "@/constants/digitalTwin";
import {
  evaluateWheelSlot,
  addYearsToDateString,
} from "@/utils/tireManagement/tireCalculations";
import { TIRE_THRESHOLDS } from "@/constants/truck/tireRules";

/**
 * Mengupdate data inspeksi ban dan odometer pada armada aktif
 */
export function updateTruckTireInspection(
  truckList: TruckFleetTireItem[],
  activeTruckId: string,
  updatedTire: TireAsset,
  newOdometer: number,
): TruckFleetTireItem[] {
  return truckList.map((truck) => {
    if (truck.id !== activeTruckId) {
      return truck;
    }
    const updatedTires = truck.tires.map((t) => {
      if (t.id === updatedTire.id) {
        return updatedTire;
      }
      return t;
    });
    return {
      ...truck,
      currentOdometer: Math.max(truck.currentOdometer, newOdometer),
      tires: updatedTires,
    };
  });
}

/**
 * Mendapatkan slot roda berikutnya dalam urutan inspeksi berantai
 */
export function getNextAuditWheelSlot(
  currentPosition: WheelPosition,
  chassisType: string | undefined,
  truckTires: TireAsset[],
  currentOdometer: number,
) {
  const auditSequence = getAuditSequence(chassisType);
  const currentIndex = auditSequence.indexOf(currentPosition);
  const nextIndex = (currentIndex + 1) % auditSequence.length;
  const nextPosition = auditSequence[nextIndex];
  const nextTire =
    truckTires.find((t) => {
      return t.currentPosition === nextPosition;
    }) || null;

  return evaluateWheelSlot(nextPosition, nextTire, currentOdometer);
}

/**
 * Posisi ban terpasang berikutnya dalam urutan inspeksi (slot kosong dilewati)
 */
export function getNextTirePosition(
  currentPosition: WheelPosition,
  chassisType: string | undefined,
  truckTires: TireAsset[],
): WheelPosition {
  const mounted = new Set(truckTires.map((tire) => tire.currentPosition));
  const sequence = getAuditSequence(chassisType);
  const start = sequence.indexOf(currentPosition) + 1;
  const ordered = [...sequence.slice(start), ...sequence.slice(0, start)];
  return ordered.find((position) => mounted.has(position)) ?? currentPosition;
}

/**
 * Menjalankan rotasi ban (Swap posisi atau Ganti dari Gudang)
 */
export function executeTireRotation(
  truckList: TruckFleetTireItem[],
  warehouseTires: TireAsset[],
  activeTruckId: string,
  payload: RotationResultPayload,
): {
  updatedTruckList: TruckFleetTireItem[];
  updatedWarehouseTires: TireAsset[];
} {
  if (payload.mode === "SWAP_POSITION" && payload.targetPosition) {
    const targetPos = payload.targetPosition;
    const updatedTruckList = truckList.map((truck) => {
      if (truck.id !== activeTruckId) {
        return truck;
      }
      const updatedTires = truck.tires.map((t) => {
        if (t.id === payload.sourceTire.id) {
          return { ...t, currentPosition: targetPos };
        }
        if (payload.targetTire && t.id === payload.targetTire.id) {
          return { ...t, currentPosition: payload.sourcePosition };
        }
        return t;
      });
      return { ...truck, tires: updatedTires };
    });
    return { updatedTruckList, updatedWarehouseTires: warehouseTires };
  }

  if (
    payload.mode === "REPLACE_FROM_WAREHOUSE" &&
    payload.warehouseTireToInstall
  ) {
    const warehouseTire = payload.warehouseTireToInstall;
    const todayStr = new Date().toISOString().split("T")[0];
    const dest = payload.sourceTireDestination || "GUDANG";
    const kmDelta = Math.max(
      0,
      payload.odometer - (payload.sourceTire.installOdometer || 0),
    );
    const newTireForTruck: TireAsset = {
      ...warehouseTire,
      currentVehicleId: activeTruckId,
      currentPosition: payload.sourcePosition,
      installOdometer: payload.odometer,
      installDate: todayStr,
      expiryDate:
        warehouseTire.retreadStatus === "R0"
          ? addYearsToDateString(
              todayStr,
              TIRE_THRESHOLDS.NEW_TIRE_USAGE_EXPIRY_YEARS,
            )
          : warehouseTire.expiryDate,
      lastInspectionDate: todayStr,
    };
    const tireMovedToWarehouse: TireAsset = {
      ...payload.sourceTire,
      currentVehicleId: null,
      currentPosition: dest,
      retreadStatus:
        dest === "AFKIR" ? "AFKIR" : payload.sourceTire.retreadStatus,
      warehouseEntryDate: todayStr,
      accumulatedKm: Math.max(payload.sourceTire.accumulatedKm || 0, kmDelta),
      disposalReason:
        dest === "AFKIR"
          ? payload.reason || "Diafkirkan dari Digital Twin Armada"
          : payload.sourceTire.disposalReason,
    };

    const updatedTruckList = truckList.map((truck) => {
      if (truck.id !== activeTruckId) {
        return truck;
      }
      const filteredTires = truck.tires.filter((t) => {
        return t.id !== payload.sourceTire.id;
      });
      return { ...truck, tires: [...filteredTires, newTireForTruck] };
    });

    const updatedWarehouseTires = [
      ...warehouseTires.filter((w) => {
        return w.id !== warehouseTire.id;
      }),
      tireMovedToWarehouse,
    ];

    return { updatedTruckList, updatedWarehouseTires };
  }

  return { updatedTruckList: truckList, updatedWarehouseTires: warehouseTires };
}

/**
 * Memasang ban baru atau ban dari gudang ke slot kosong
 */
export function installTireToSlot(
  truckList: TruckFleetTireItem[],
  warehouseTires: TireAsset[],
  activeTruckId: string,
  position: WheelPosition,
  newTire: TireAsset,
): {
  updatedTruckList: TruckFleetTireItem[];
  updatedWarehouseTires: TireAsset[];
} {
  const updatedTruckList = truckList.map((truck) => {
    if (truck.id !== activeTruckId) {
      return truck;
    }
    const filteredTires = truck.tires.filter((t) => {
      return t.currentPosition !== position;
    });
    return { ...truck, tires: [...filteredTires, newTire] };
  });

  const updatedWarehouseTires = warehouseTires.filter((w) => {
    return w.id !== newTire.id;
  });

  return { updatedTruckList, updatedWarehouseTires };
}

/**
 * Menukar ban operasional dengan ban serep (S1) secara darurat
 */
export function swapTireWithSpare(
  truckList: TruckFleetTireItem[],
  activeTruckId: string,
  position: WheelPosition,
): TruckFleetTireItem[] {
  return truckList.map((truck) => {
    if (truck.id !== activeTruckId) {
      return truck;
    }
    const updatedTires = truck.tires.map((t) => {
      if (t.currentPosition === position) {
        return { ...t, currentPosition: "S1" as WheelPosition };
      }
      if (t.currentPosition === "S1") {
        return { ...t, currentPosition: position };
      }
      return t;
    });
    return { ...truck, tires: updatedTires };
  });
}

/**
 * Memberikan toleransi mekanik (+5.000 KM override)
 */
export function applyMechanicOverride(
  truckList: TruckFleetTireItem[],
  activeTruckId: string,
  position: WheelPosition,
  mechanicName: string,
  reason: string,
  overridePhotoUrl?: string,
): {
  updatedTruckList: TruckFleetTireItem[];
  updatedTire: TireAsset | null;
} {
  let updatedTireRef: TireAsset | null = null;

  const updatedTruckList = truckList.map((truck) => {
    if (truck.id !== activeTruckId) {
      return truck;
    }
    const updatedTires = truck.tires.map((t) => {
      if (t.currentPosition === position) {
        const overridden: TireAsset = {
          ...t,
          isMechanicOverridden: true,
          overrideReason: reason,
          overrideApprovedBy: mechanicName,
          overridePhotoUrl: overridePhotoUrl || t.overridePhotoUrl,
        };
        updatedTireRef = overridden;
        return overridden;
      }
      return t;
    });
    return { ...truck, tires: updatedTires };
  });

  return { updatedTruckList, updatedTire: updatedTireRef };
}

/**
 * Memindahkan ban dari satu slot roda ke slot roda lain (truk yang sama)
 */
export function moveTireBetweenSlots(
  truckList: TruckFleetTireItem[],
  activeTruckId: string,
  fromPosition: WheelPosition,
  toPosition: WheelPosition,
): TruckFleetTireItem[] {
  return truckList.map((truck) => {
    if (truck.id !== activeTruckId) {
      return truck;
    }
    const updatedTires = truck.tires.map((t) => {
      if (t.currentPosition === fromPosition) {
        return { ...t, currentPosition: toPosition };
      }
      return t;
    });
    return { ...truck, tires: updatedTires };
  });
}

/**
 * Memindahkan/mengambil ban dari unit truk lain di armada ke slot kosong truk aktif
 */
export function transferTireFromOtherTruck(
  truckList: TruckFleetTireItem[],
  sourceTruckId: string,
  sourceTireId: string,
  targetTruckId: string,
  targetPosition: WheelPosition,
  targetOdometer: number,
): TruckFleetTireItem[] {
  let movedTire: TireAsset | null = null;

  // 1. Ambil ban dari truk sumber
  const intermediateList = truckList.map((truck) => {
    if (truck.id !== sourceTruckId) {
      return truck;
    }
    const targetTire = truck.tires.find((t) => {
      return t.id === sourceTireId;
    });
    if (targetTire) {
      movedTire = {
        ...targetTire,
        currentVehicleId: targetTruckId,
        currentPosition: targetPosition,
        installOdometer: targetOdometer,
        lastInspectionDate: new Date().toISOString().split("T")[0],
      };
    }
    return {
      ...truck,
      tires: truck.tires.filter((t) => {
        return t.id !== sourceTireId;
      }),
    };
  });

  if (!movedTire) {
    return truckList;
  }

  const validMovedTire: TireAsset = movedTire;

  // 2. Pasang ban ke truk tujuan
  return intermediateList.map((truck) => {
    if (truck.id !== targetTruckId) {
      return truck;
    }
    const filteredTires = truck.tires.filter((t) => {
      return t.currentPosition !== targetPosition;
    });
    return {
      ...truck,
      tires: [...filteredTires, validMovedTire],
    };
  });
}

/**
 * Melepas ban dari slot Digital Twin dan memindahkannya ke Area Afkir / Scrap Gudang
 */
export function removeTireToAfkir(
  truckList: TruckFleetTireItem[],
  warehouseTires: TireAsset[],
  activeTruckId: string,
  position: WheelPosition,
  currentOdometer: number,
  reason: string = "Dilepas & diafkirkan dari Digital Twin Armada",
): {
  updatedTruckList: TruckFleetTireItem[];
  updatedWarehouseTires: TireAsset[];
  removedTire: TireAsset | null;
} {
  let removedTireRef: TireAsset | null = null;
  const todayStr = new Date().toISOString().split("T")[0];

  const updatedTruckList = truckList.map((truck) => {
    if (truck.id !== activeTruckId) {
      return truck;
    }
    const target = truck.tires.find((t) => t.currentPosition === position);
    if (target) {
      const kmDelta = Math.max(
        0,
        currentOdometer - (target.installOdometer || 0),
      );
      removedTireRef = {
        ...target,
        retreadStatus: "AFKIR",
        currentVehicleId: null,
        currentPosition: "AFKIR",
        warehouseEntryDate: todayStr,
        accumulatedKm: Math.max(target.accumulatedKm || 0, kmDelta),
        disposalReason: reason,
      };
    }
    return {
      ...truck,
      tires: truck.tires.filter((t) => t.currentPosition !== position),
    };
  });

  if (!removedTireRef) {
    return { updatedTruckList, updatedWarehouseTires: warehouseTires, removedTire: null };
  }

  const afkirTire: TireAsset = removedTireRef;
  const updatedWarehouseTires = [
    afkirTire,
    ...warehouseTires.filter((w) => w.id !== afkirTire.id),
  ];

  return { updatedTruckList, updatedWarehouseTires, removedTire: afkirTire };
}
