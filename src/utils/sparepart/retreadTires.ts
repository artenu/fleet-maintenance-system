// src/utils/sparepart/retreadTires.ts
// Ban yang boleh dikirim ke vendor vulkanisir lewat PO (aturan sama dengan BE)
import type { TireDto } from "@/types/apiDtos";

const MAX_PUNCTURES = 3;

/** Ban bekas di gudang: bukan ban baru yang belum pernah dipakai, bukan R3/AFKIR, belum 3x bocor */
export function canRetreadFromWarehouse(tire: TireDto): boolean {
  const isUnusedNew = tire.retreadStatus === "R0" && !tire.firstInstalledAt;
  const isAtLimit = tire.retreadStatus === "R3" || tire.retreadStatus === "AFKIR";
  return tire.locationType === "WAREHOUSE" && !isUnusedNew && !isAtLimit && tire.totalPunctures < MAX_PUNCTURES;
}
