// src/utils/apiAdapters/inspectionAdapter.ts
// Inspeksi ban: form FE ➔ payload BE, dan inspeksi terakhir BE ➔ detail ban FE
import { resolveApiUrl } from "@/lib/api-client";
import type {
  CreateTireInspectionDto,
  TireInspectionDto,
} from "@/types/apiDtos";
import type { TireAsset } from "@/types/TireManagement/tires";

export type InspectionFormPayload = Omit<
  CreateTireInspectionDto,
  "attachmentIds"
>;

export function toInspectionPayload(
  tire: TireAsset,
  odometerKm: number,
): InspectionFormPayload {
  return {
    inspectionDate: tire.lastInspectionDate ?? undefined,
    physicalPercent: tire.lastInspectionPercent,
    treadDepthMm: tire.treadDepthMm,
    pressurePsi: tire.pressurePsi,
    odometerKm: Math.round(odometerKm),
    // AFKIR ditetapkan lewat aksi lepas & afkir, bukan inspeksi
    retreadStatusObserved:
      tire.retreadStatus === "AFKIR" ? undefined : tire.retreadStatus,
    visualDamages: tire.visualDamages ?? [],
    punctureByCycle: tire.punctureByCycle,
    actionRecommendation: tire.actionRecommendation,
    notes: tire.inspectionNotes || undefined,
  };
}

/** Lengkapi ban dengan temuan inspeksi terakhir (foto, cacat, catatan) */
export function withLatestInspection(
  tire: TireAsset,
  inspection: TireInspectionDto | null | undefined,
): TireAsset {
  if (!inspection || inspection.tireId !== tire.id) {
    return tire;
  }
  return {
    ...tire,
    visualDamages: inspection.visualDamages,
    inspectorName: inspection.inspectorName ?? undefined,
    inspectionNotes: inspection.notes ?? undefined,
    actionRecommendation: inspection.actionRecommendation ?? undefined,
    photoEvidenceUrls: inspection.photos.map((p) => resolveApiUrl(p.url)),
  };
}
