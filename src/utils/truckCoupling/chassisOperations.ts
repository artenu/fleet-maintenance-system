// src/utils/truckCoupling/chassisOperations.ts
import { CHASSIS_TYPE_INFO } from "@/constants/truck";
import type {
  ChassisTrailerAsset,
  ChassisType,
  TireAsset,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import { EXPECTED_TIRE_COUNTS } from "@/constants/digitalTwin";
import { isTrailerTirePosition } from "@/utils/tireManagement/wheelLayout";

/**
 * Menghitung jumlah ban yang diharapkan terpasang berdasarkan status sasis
 */
export function getExpectedTireCount(
  isBobtail: boolean,
  configType?: ChassisType,
): number {
  if (isBobtail) {
    return EXPECTED_TIRE_COUNTS.BOBTAIL;
  }
  return CHASSIS_TYPE_INFO[configType ?? "3_AXLE"].totalTires;
}

/**
 * Menghitung jumlah armada yang bannya belum lengkap atau unit baru (0 ban)
 */
export function countIncompleteTiresTrucks(
  truckList: TruckFleetTireItem[],
  chassisList: ChassisTrailerAsset[],
): number {
  return truckList.filter((truck) => {
    const attachedChassis = chassisList.find((c) => {
      return c.attachedHeadId === truck.id;
    });
    const isBobtail = !attachedChassis;
    const configType = attachedChassis?.type || truck.chassisType;
    const expectedCount = getExpectedTireCount(isBobtail, configType);
    const installedCount = truck.tires.filter((t) => {
      return t.currentPosition !== "S1";
    }).length;
    const hasNoTires = truck.tires.length === 0;
    return hasNoTires || installedCount < expectedCount;
  }).length;
}

function detachTrailerTiresFromTruck(
  truck: TruckFleetTireItem,
): {
  headTires: TireAsset[];
  detachedTrailerTires: TireAsset[];
} {
  const headTires: TireAsset[] = [];
  const detachedTrailerTires: TireAsset[] = [];

  for (const tire of truck.tires) {
    if (isTrailerTirePosition(tire.currentPosition)) {
      const elapsedOnRig = Math.max(
        0,
        truck.currentOdometer - (tire.installOdometer || 0),
      );
      detachedTrailerTires.push({
        ...tire,
        currentVehicleId: null,
        accumulatedKm: elapsedOnRig,
      });
    } else {
      headTires.push(tire);
    }
  }

  return { headTires, detachedTrailerTires };
}

function attachTrailerTiresToTruck(
  chassisTires: TireAsset[] | undefined,
  truck: TruckFleetTireItem,
): TireAsset[] {
  if (!chassisTires || chassisTires.length === 0) {
    return [];
  }
  return chassisTires.map((tire) => {
    const priorKm = tire.accumulatedKm || 0;
    return {
      ...tire,
      currentVehicleId: truck.id,
      installOdometer: Math.max(0, truck.currentOdometer - priorKm),
    };
  });
}

/**
 * Mengaitkan sasis ke kepala truk (Drop & Hook Coupling).
 * Ban trailer (C1–C12) ikut berpindah bersama aset sasisnya.
 */
export function coupleChassisToHead(
  truckList: TruckFleetTireItem[],
  chassisList: ChassisTrailerAsset[],
  truckId: string,
  newChassis: ChassisTrailerAsset,
): {
  updatedTruckList: TruckFleetTireItem[];
  updatedChassisList: ChassisTrailerAsset[];
} {
  const targetTruck = truckList.find((t) => t.id === truckId);
  const { headTires, detachedTrailerTires } = targetTruck
    ? detachTrailerTiresFromTruck(targetTruck)
    : { headTires: [], detachedTrailerTires: [] };

  const storedNewChassis = chassisList.find((c) => c.id === newChassis.id);
  const incomingTrailerTires = targetTruck
    ? attachTrailerTiresToTruck(
        newChassis.tires ?? storedNewChassis?.tires,
        targetTruck,
      )
    : [];

  const updatedChassisList = chassisList.map((c) => {
    if (c.id === newChassis.id) {
      return {
        ...newChassis,
        status: "ATTACHED" as const,
        attachedHeadId: truckId,
        tires: undefined,
      };
    }
    if (c.attachedHeadId === truckId) {
      return {
        ...c,
        status: "STANDALONE_POOL" as const,
        attachedHeadId: null,
        tires: detachedTrailerTires,
      };
    }
    return c;
  });

  const updatedTruckList = truckList.map((t) => {
    if (t.id === truckId) {
      return {
        ...t,
        capacity: newChassis.lengthCategory,
        chassisType: newChassis.type,
        tires: [...headTires, ...incomingTrailerTires],
      };
    }
    return t;
  });

  return { updatedTruckList, updatedChassisList };
}

/**
 * Melepas sasis dari kepala truk (Uncoupling to Pool).
 * Ban trailer (C1–C12) dikembalikan ke aset sasis agar kepala truk berstatus Bobtail (H1–H6 + S1).
 */
export function uncoupleChassisFromHead(
  truckList: TruckFleetTireItem[],
  chassisList: ChassisTrailerAsset[],
  truckId: string,
): {
  updatedTruckList: TruckFleetTireItem[];
  updatedChassisList: ChassisTrailerAsset[];
} {
  const targetTruck = truckList.find((t) => t.id === truckId);
  const { headTires, detachedTrailerTires } = targetTruck
    ? detachTrailerTiresFromTruck(targetTruck)
    : { headTires: [], detachedTrailerTires: [] };

  const updatedChassisList = chassisList.map((c) => {
    if (c.attachedHeadId === truckId) {
      return {
        ...c,
        status: "STANDALONE_POOL" as const,
        attachedHeadId: null,
        tires: detachedTrailerTires,
      };
    }
    return c;
  });

  const updatedTruckList = truckList.map((t) => {
    if (t.id === truckId) {
      return {
        ...t,
        tires: headTires,
      };
    }
    return t;
  });

  return { updatedTruckList, updatedChassisList };
}
