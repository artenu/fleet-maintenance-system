// src/utils/tireManagement/warehouseTires.ts
import type { TireAsset } from "@/types/TireManagement/tires";

/** Siap pakai di gudang (bukan AFKIR, bukan di vendor vulkanisir) */
export const isStandbyTire = (tire: TireAsset): boolean =>
  tire.currentPosition === "GUDANG" && tire.retreadStatus !== "AFKIR";

export const isAfkirTire = (tire: TireAsset): boolean =>
  tire.currentPosition === "AFKIR" || tire.retreadStatus === "AFKIR";
