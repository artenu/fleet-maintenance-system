// src/hooks/inspection/useBapRevision.ts
// Simpan revisi BAP yang sudah dikirim / disetujui (wajib alasan, tercatat di riwayat)
import { useReviseBapMutation } from "@/hooks/mutations";
import { resolveApiUrl, type ApiError } from "@/lib/api-client";
import type { VehicleInspectionDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import type { BapFormState } from "@/types/VehicleInspection";
import { toNewPhotoFiles } from "@/utils/files/dataUrl";
import { toRevisionPayload } from "@/utils/vehicleInspection";

interface ServerPhoto {
  id: string;
  url: string;
}

function driverPhotoOf(bap: VehicleInspectionDto | null): ServerPhoto | null {
  const photo = bap?.attachments.find(
    (file) => file.category === "BAP_DRIVER_PHOTO",
  );
  return photo ? { id: photo.id, url: resolveApiUrl(photo.url) } : null;
}

export function useBapRevision(
  revision: VehicleInspectionDto | null,
  notify: Notify,
) {
  const revise = useReviseBapMutation();
  const originalPhoto = driverPhotoOf(revision);

  /** null = gagal (pesan sudah ditampilkan) */
  const saveRevision = async (
    form: BapFormState,
    reason: string,
  ): Promise<VehicleInspectionDto | null> => {
    if (!revision) {
      return null;
    }
    const photoUrl = form.driverPhotoUrl;
    const isPhotoReplaced =
      originalPhoto !== null && originalPhoto.url !== photoUrl;
    try {
      return await revise.mutateAsync({
        id: revision.id,
        payload: toRevisionPayload(form, revision, reason),
        newPhotos: toNewPhotoFiles(photoUrl ? [photoUrl] : [], "foto-supir"),
        removedPhotoId: isPhotoReplaced ? originalPhoto.id : null,
      });
    } catch (error) {
      notify("warning", "Revisi BAP gagal disimpan", (error as ApiError).message);
      return null;
    }
  };

  return {
    originalPhotoUrl: originalPhoto?.url ?? null,
    saveRevision,
    isSaving: revise.isPending,
  };
}
