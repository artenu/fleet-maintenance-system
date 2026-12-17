// src/hooks/truckCoupling/useChassisOperations.ts
import { getChassisTypeLabel } from "@/constants/truck";
import { useState, useMemo, type Dispatch, type SetStateAction } from "react";
import { mockChassisPoolList } from "@/data/mockChassisPool";
import type {
  ChassisTrailerAsset,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import {
  countIncompleteTiresTrucks,
  coupleChassisToHead,
  uncoupleChassisFromHead,
} from "@/utils/truckCoupling/chassisOperations";

interface UseChassisOperationsProps {
  truckList: TruckFleetTireItem[];
  setTruckList: Dispatch<SetStateAction<TruckFleetTireItem[]>>;
  addToast: (
    type: "success" | "warning" | "info",
    title: string,
    description?: string,
  ) => void;
  onLogActivity?: (
    truckCode: string,
    desc: string,
    type: "ROTASI_GANDAR" | "GANTI_BARU" | "VULKANISIR" | "AFKIR",
  ) => void;
}

export function useChassisOperations({
  truckList,
  setTruckList,
  addToast,
  onLogActivity,
}: UseChassisOperationsProps) {
  const [chassisList, setChassisList] =
    useState<ChassisTrailerAsset[]>(mockChassisPoolList);

  const incompleteTiresTruckCount = useMemo(() => {
    return countIncompleteTiresTrucks(truckList, chassisList);
  }, [truckList, chassisList]);

  const handleCoupleChassis = (
    truckId: string,
    newChassis: ChassisTrailerAsset,
  ) => {
    const result = coupleChassisToHead(
      truckList,
      chassisList,
      truckId,
      newChassis,
    );
    setChassisList(result.updatedChassisList);
    setTruckList(result.updatedTruckList);

    const targetTruck = truckList.find((t) => t.id === truckId);
    if (onLogActivity && targetTruck) {
      onLogActivity(
        targetTruck.unitCode,
        `Perangkaian sasis (Drop & Hook): mengaitkan ${newChassis.chassisCode} (${newChassis.lengthCategory} • ${getChassisTypeLabel(newChassis.type)})`,
        "ROTASI_GANDAR",
      );
    }

    addToast(
      "success",
      `Sasis ${newChassis.chassisCode} Berhasil Dikaitkan!`,
      `Truk sekarang berkonfigurasi ${newChassis.lengthCategory} (${getChassisTypeLabel(newChassis.type)}).`,
    );
  };

  const handleUncoupleChassis = (truckId: string) => {
    const detachedChassis = chassisList.find(
      (c) => c.attachedHeadId === truckId,
    );
    const result = uncoupleChassisFromHead(truckList, chassisList, truckId);
    setChassisList(result.updatedChassisList);
    setTruckList(result.updatedTruckList);

    const targetTruck = truckList.find((t) => t.id === truckId);
    if (onLogActivity && targetTruck && detachedChassis) {
      onLogActivity(
        targetTruck.unitCode,
        `Pelepasan sasis ${detachedChassis.chassisCode} ke Pool (unit berstatus Bobtail 6 ban)`,
        "ROTASI_GANDAR",
      );
    }

    addToast(
      "info",
      "Sasis Berhasil Dilepas ke Pool",
      "Kepala truk kini berstatus Bobtail (tanpa sasis).",
    );
  };

  return {
    chassisList,
    setChassisList,
    incompleteTiresTruckCount,
    handleCoupleChassis,
    handleUncoupleChassis,
  };
}
