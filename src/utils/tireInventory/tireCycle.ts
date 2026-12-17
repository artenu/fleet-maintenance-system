// src/utils/tireInventory/tireCycle.ts
import type {
  TireLifecycleEvent,
  TireLifecycleRecord,
} from "@/types/TireLifecycleView";
import type { TireAsset } from "@/types/TireManagement/tires";
import { sortEventsNewestFirst } from "@/utils/tireDetail";

/** Kejadian saat ban terakhir kali diafkir */
export function getAfkirEvent(
  record: TireLifecycleRecord,
): TireLifecycleEvent | null {
  return (
    sortEventsNewestFirst(record.events).find(
      (event) => event.eventType === "MARKED_AFKIR",
    ) ?? null
  );
}

/** Siklus R0–R3; untuk ban afkir diambil dari riwayat karena status sekarang sudah "AFKIR" */
export function getLastCycle(record: TireLifecycleRecord): string {
  if (record.currentRetreadStatus !== "AFKIR") {
    return record.currentRetreadStatus;
  }
  const cycle = getAfkirEvent(record)?.retreadStatusBefore;
  return cycle && cycle !== "AFKIR" ? cycle : "—";
}

/** Siklus yang tampil di tabel stok; tanpa riwayat, pakai status ban sekarang */
export function getTireCycle(
  tire: TireAsset,
  record?: TireLifecycleRecord,
): string {
  return record ? getLastCycle(record) : tire.retreadStatus;
}

/** "R0" ➔ "Baru", "R2" ➔ "Vulkanisir 2×" */
export function getCycleDescription(cycle: string, isAfkir: boolean): string {
  if (cycle === "R0") {
    return isAfkir ? "Belum divulkanisir" : "Baru";
  }
  return cycle.startsWith("R") ? `Vulkanisir ${cycle.slice(1)}×` : "";
}
