// src/utils/dashboard/fleetTruckText/odometerText.ts
// Teks asal pembacaan odometer
import type { OdometerSourceDto } from "@/types/apiDtos";
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";

const SOURCE_LABELS: Record<OdometerSourceDto, string> = {
  HINO: "sensor Hino",
  MAXIVICE: "sensor Maxivice",
  MANUAL: "input manual",
  INSPECTION: "dari inspeksi",
};

/** "Diperbarui 16 Des 2026, 14.07 · sensor Hino" */
export function getOdometerCardSub({
  lastIotSync,
  odometerSource,
}: TruckFleetTireItem): string {
  return odometerSource
    ? `Diperbarui ${lastIotSync} · ${SOURCE_LABELS[odometerSource]}`
    : "Belum ada pembacaan odometer";
}
