// src/utils/apiAdapters/chassisAdapter.ts
// GET /chassis + semua ban ➔ daftar sasis halaman Coupling (termasuk yang standby & di bengkel)
import { toChassisType } from "./chassisTypeAdapter";
import type { ChassisDto, TireDto } from "@/types/apiDtos";
import type { ChassisTrailerAsset } from "@/types/TireManagement/tires";
import { toTireAsset } from "./tireAdapter";

function groupTiresByChassis(tires: TireDto[]): Map<string, TireDto[]> {
  const grouped = new Map<string, TireDto[]>();
  tires.forEach((tire) => {
    const chassisId = tire.currentChassis?.id;
    if (chassisId) {
      grouped.set(chassisId, [...(grouped.get(chassisId) ?? []), tire]);
    }
  });
  return grouped;
}

/** Sasis nonaktif tidak bisa dirangkai, jadi tidak ditampilkan */
export function toChassisPool(
  chassisList: ChassisDto[],
  tires: TireDto[],
): ChassisTrailerAsset[] {
  const tiresByChassis = groupTiresByChassis(tires);
  return chassisList
    .filter((chassis) => chassis.operationalStatus !== "INACTIVE")
    .map((chassis) => ({
      id: chassis.id,
      chassisCode: chassis.chassisCode,
      type: toChassisType(chassis.axleConfig),
      lengthCategory: chassis.containerSize === "FT_40" ? "40FT" : "20FT",
      wheelCount: chassis.wheelCount,
      attachedHeadId: chassis.currentHead?.id ?? null,
      attachedHeadCode: chassis.currentHead?.unitCode ?? null,
      status: chassis.couplingStatus,
      tires: (tiresByChassis.get(chassis.id) ?? []).map((tire) =>
        toTireAsset(tire),
      ),
    }));
}
