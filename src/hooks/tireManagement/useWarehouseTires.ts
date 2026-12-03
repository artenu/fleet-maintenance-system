// src/hooks/tireManagement/useWarehouseTires.ts
import { useState } from "react";
import { mockWarehouseTires } from "@/data/mockTires";
import type { RetreadStatus, TireAsset } from "@/types/TireManagement/tires";
import { TIRE_THRESHOLDS } from "@/constants/truck/tireRules";
import { addYearsToDateString } from "@/utils/tireManagement/tireCalculations";

interface UseWarehouseTiresProps {
  addToast?: (
    type: "success" | "warning" | "info",
    title: string,
    description?: string,
  ) => void;
  onLogActivity?: (
    truck: string,
    desc: string,
    type: "ROTASI_GANDAR" | "GANTI_BARU" | "VULKANISIR" | "AFKIR",
  ) => void;
}

function getNextRetreadStatus(current: RetreadStatus): RetreadStatus {
  if (current === "R0") {
    return "R1";
  }
  if (current === "R1") {
    return "R2";
  }
  if (current === "R2") {
    return "R3";
  }
  return current;
}

export function useWarehouseTires({
  addToast,
  onLogActivity,
}: UseWarehouseTiresProps = {}) {
  // 1. State Stok Ban Gudang Pool
  const [warehouseTires, setWarehouseTires] =
    useState<TireAsset[]>(mockWarehouseTires);

  // 2. Aksi Penerimaan Ban Baru / Hasil Vulkanisir ke Gudang
  const handleConfirmReceiveTire = (newTire: TireAsset) => {
    setWarehouseTires((prev) => {
      return [newTire, ...prev];
    });

    if (addToast) {
      addToast(
        "success",
        `Ban ${newTire.serialNumber} Berhasil Masuk Gudang!`,
        `Merk: ${newTire.brand}, Status: ${newTire.retreadStatus}, Tapak: ${newTire.treadDepthMm || 14} mm.`,
      );
    }

    if (onLogActivity) {
      const isNew = newTire.retreadStatus === "R0";
      onLogActivity(
        "GUDANG POOL",
        `Penerimaan ban ${newTire.serialNumber} (${newTire.brand} ${newTire.retreadStatus}) ke stok gudang pool.`,
        isNew ? "GANTI_BARU" : "VULKANISIR",
      );
    }
  };

  // 3. Aksi Terima Kembali Ban Selesai Vulkanisir -> Rak Gudang Siap Pakai
  const handleReturnFromRetread = (tireId: string): TireAsset | null => {
    let returnedTire: TireAsset | null = null;
    const todayStr = new Date().toISOString().split("T")[0];

    setWarehouseTires((prev) =>
      prev.map((t) => {
        if (t.id !== tireId) {
          return t;
        }
        const nextRetread = getNextRetreadStatus(t.retreadStatus);
        returnedTire = {
          ...t,
          retreadStatus: nextRetread,
          currentPosition: "GUDANG",
          currentVehicleId: null,
          warehouseEntryDate: todayStr,
          expiryDate: addYearsToDateString(
            todayStr,
            TIRE_THRESHOLDS.WAREHOUSE_UNUSED_EXPIRY_YEARS,
          ),
          lastInspectionPercent: 95,
          lastInspectionDate: todayStr,
          treadDepthMm: 13.5,
        };
        return returnedTire;
      }),
    );

    if (returnedTire) {
      const finalized: TireAsset = returnedTire;
      if (addToast) {
        addToast(
          "success",
          `Ban ${finalized.serialNumber} Selesai Vulkanisir (${finalized.retreadStatus})!`,
          "Ban telah dipindahkan ke rak Gudang Standby dan siap dipasang ke armada.",
        );
      }
      if (onLogActivity) {
        onLogActivity(
          "GUDANG POOL",
          `Ban ${finalized.serialNumber} selesai proses vulkanisir (${finalized.retreadStatus}) dan masuk kembali ke stok siap pakai.`,
          "VULKANISIR",
        );
      }
    }

    return returnedTire;
  };

  return {
    warehouseTires,
    setWarehouseTires,
    handleConfirmReceiveTire,
    handleReturnFromRetread,
  };
}
