// src/utils/vehicleInspection/bapRevision.ts
// Edit BAP yang sudah dikirim: isi form dari BAP itu, lalu payload revisi untuk BE
import type {
  ReviseVehicleInspectionDto,
  VehicleInspectionDto,
} from "@/types/apiDtos";
import type {
  BapFormState,
  VehicleInspectionHeader,
} from "@/types/VehicleInspection";
import { toBapForm, toBapPayload } from "./bapForm";

/** Form hanya menyimpan jam:menit */
function toMinuteKey(value: string): string {
  return new Date(value).toISOString().slice(0, 16);
}

/** BAP yang bisa direvisi: sudah dikirim atau sudah disetujui */
export function isRevisableBap(bap: VehicleInspectionDto): boolean {
  return bap.status === "SUBMITTED" || bap.status === "APPROVED";
}

/**
 * Isi form dari BAP yang direvisi. Sasis, supir, odometer & petugas mengikuti BAP,
 * bukan kondisi unit sekarang, supaya tidak ikut tercatat sebagai perubahan.
 */
export function toRevisionForm(
  bap: VehicleInspectionDto,
  unitHeader: VehicleInspectionHeader,
  driverPhotoUrl: string | null,
): BapFormState {
  const header: VehicleInspectionHeader = {
    ...unitHeader,
    chassisCode: bap.chassis?.code ?? "",
    driverName: "",
    odometer: 0,
    inspectorName: bap.mechanicName ?? "",
  };
  return toBapForm(bap, header, driverPhotoUrl);
}

/** Payload POST /revise: unit & sasis tetap, waktu hanya dikirim jika diubah */
export function toRevisionPayload(
  form: BapFormState,
  bap: VehicleInspectionDto,
  reason: string,
): ReviseVehicleInspectionDto {
  const {
    vehicleId: _vehicleId,
    chassisId: _chassisId,
    inspectedAt,
    ...fields
  } = toBapPayload(form, bap.vehicle.id, bap.chassis?.id);
  const isTimeChanged =
    inspectedAt !== undefined &&
    toMinuteKey(inspectedAt) !== toMinuteKey(bap.inspectedAt);
  return {
    ...fields,
    inspectedAt: isTimeChanged ? inspectedAt : undefined,
    reason,
    expectedUpdatedAt: bap.updatedAt,
  };
}
