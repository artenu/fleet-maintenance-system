// src/utils/dashboard/fleetTruckText/truckSubtitle.ts
// Teks identitas truk di judul modal
import type {
  ChassisTrailerAsset,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";

/** "B 9055 UEK · menarik CHS-009 (20 ft)" */
export function getTruckSubtitle(
  truck: TruckFleetTireItem,
  chassis: ChassisTrailerAsset | null,
): string {
  if (!chassis) {
    return `${truck.plateNumber} · tanpa sasis (bobtail)`;
  }
  const length = chassis.lengthCategory === "20FT" ? "20 ft" : "40 ft";
  return `${truck.plateNumber} · menarik ${chassis.chassisCode} (${length})`;
}
