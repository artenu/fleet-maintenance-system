// src/hooks/inspection/useBapPersistence.ts
// Simpan BAP ke BE: draft (buat / perbarui) lalu kirim. Draft diingat supaya kirim ulang tidak membuat BAP dobel.
import { useState } from "react";
import { useSaveBapMutation, useSubmitBapMutation } from "@/hooks/mutations";
import { useBapDraftQuery } from "@/hooks/queries";
import {
  isStaleDataError,
  resolveApiUrl,
  type ApiError,
} from "@/lib/api-client";
import type {
  CreateVehicleInspectionDto,
  VehicleInspectionDto,
} from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { toNewPhotoFiles } from "@/utils/files/dataUrl";

interface ServerPhoto {
  id: string;
  url: string;
}

interface SavedDraft {
  id: string;
  number: string;
  photo: ServerPhoto | null;
  updatedAt: string;
}

interface UseBapPersistenceProps {
  vehicleId: string | undefined;
  isApi: boolean;
  notify: Notify;
}

export interface BapSaveInput {
  payload: CreateVehicleInspectionDto;
  photoUrl: string | null;
}

function toSavedDraft(bap: VehicleInspectionDto): SavedDraft {
  const photo = bap.attachments.find(
    (file) => file.category === "BAP_DRIVER_PHOTO",
  );
  return {
    id: bap.id,
    number: bap.inspectionNumber,
    photo: photo ? { id: photo.id, url: resolveApiUrl(photo.url) } : null,
    updatedAt: bap.updatedAt,
  };
}

export function useBapPersistence({
  vehicleId,
  isApi,
  notify,
}: UseBapPersistenceProps) {
  const [draft, setDraft] = useState<SavedDraft | null>(null);
  const serverDraft = useBapDraftQuery(vehicleId, isApi);
  const save = useSaveBapMutation();
  const submit = useSubmitBapMutation();

  const openDraft = (bap: VehicleInspectionDto): SavedDraft => {
    const saved = toSavedDraft(bap);
    setDraft(saved);
    return saved;
  };

  /** null = gagal (pesan sudah ditampilkan) */
  const saveDraft = async ({
    payload,
    photoUrl,
  }: BapSaveInput): Promise<SavedDraft | null> => {
    try {
      const bap = await save.mutateAsync({
        draftId: draft?.id ?? null,
        payload,
        newPhotos: toNewPhotoFiles(photoUrl ? [photoUrl] : [], "foto-supir"),
        removedPhotoId:
          draft?.photo && draft.photo.url !== photoUrl ? draft.photo.id : null,
        expectedUpdatedAt: draft?.updatedAt,
      });
      return openDraft(bap);
    } catch (error) {
      notify("warning", "BAP gagal disimpan", (error as ApiError).message);
      if (isStaleDataError(error)) {
        setDraft(null); // banner "lanjutkan draft" muncul dengan versi terbaru
      }
      return null;
    }
  };

  /** Draft tetap tersimpan walau kirim ditolak BE */
  const submitDraft = async (
    saved: SavedDraft,
  ): Promise<VehicleInspectionDto | null> => {
    try {
      return await submit.mutateAsync(saved.id);
    } catch (error) {
      notify(
        "warning",
        "BAP belum terkirim, draft sudah tersimpan",
        (error as ApiError).message,
      );
      return null;
    }
  };

  const pending = serverDraft.data ?? null;
  return {
    draft,
    /** Draft di server yang belum dibuka di form ini */
    resumableDraft: pending && pending.id !== draft?.id ? pending : null,
    openDraft,
    closeDraft: () => setDraft(null),
    saveDraft,
    submitDraft,
    isSaving: save.isPending || submit.isPending,
  };
}
