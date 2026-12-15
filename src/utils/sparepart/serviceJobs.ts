// src/utils/sparepart/serviceJobs.ts
import type { FleetServiceStatusDto, ServicePlanDto } from "@/types/apiDtos";

/**
 * Pekerjaan servis berkala untuk satu unit. Truk: hanya yang cocok dengan modelnya
 * (sudah disaring BE di status servis); sasis: semua pekerjaan sasis.
 */
export function getUnitServiceJobs(
  unitId: string,
  rigs: FleetServiceStatusDto[],
  chassisList: Array<{ id: string }>,
  plans: ServicePlanDto[],
): ServicePlanDto[] {
  if (chassisList.some((chassis) => chassis.id === unitId)) {
    return plans.filter((plan) => plan.target === "CHASSIS");
  }
  return rigs
    .flatMap((rig) => rig.items)
    .filter((job) => job.unitId === unitId)
    .map((job) => job.plan);
}
