// Write hooks BAP: simpan draft, kirim, setujui, hapus draft
import {
  useMutation,
  useQueryClient,
  type UseMutationResult,
} from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { attachmentService, vehicleInspectionService } from "@/services";
import type {
  CreateVehicleInspectionDto,
  VehicleInspectionDto,
} from "@/types/apiDtos";

export interface SaveBapVariables {
  /** null = buat draft baru */
  draftId: string | null;
  payload: CreateVehicleInspectionDto;
  newPhotos: File[];
  /** Foto di server yang sudah diganti / dihapus di form */
  removedPhotoId: string | null;
  expectedUpdatedAt?: string;
}

function useBapMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
): UseMutationResult<TData, ApiError, TVariables> {
  const queryClient = useQueryClient();
  return useMutation<TData, ApiError, TVariables>({
    mutationFn,
    onSuccess: async () => {
      await Promise.all(
        [
          queryKeys.vehicleInspections.all,
          queryKeys.monthlyAudits.all,
          queryKeys.fleetHealth.all,
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      );
    },
  });
}

async function saveDraft({
  draftId,
  payload,
  newPhotos,
  removedPhotoId,
  expectedUpdatedAt,
}: SaveBapVariables): Promise<VehicleInspectionDto> {
  const attachmentIds = await attachmentService.uploadAll(
    newPhotos,
    "BAP_DRIVER_PHOTO",
  );
  if (!draftId) {
    return vehicleInspectionService.create({ ...payload, attachmentIds });
  }
  const { vehicleId: _vehicleId, ...changes } = payload;
  const saved = await vehicleInspectionService.update(draftId, {
    ...changes,
    attachmentIds,
    expectedUpdatedAt,
  });
  if (removedPhotoId) {
    await vehicleInspectionService.removeAttachment(draftId, removedPhotoId);
  }
  return {
    ...saved,
    attachments: saved.attachments.filter((file) => file.id !== removedPhotoId),
  };
}

export function useSaveBapMutation() {
  return useBapMutation<VehicleInspectionDto, SaveBapVariables>(saveDraft);
}

export function useSubmitBapMutation() {
  return useBapMutation<VehicleInspectionDto, string>(
    vehicleInspectionService.submit,
  );
}

export function useApproveBapMutation() {
  return useBapMutation<VehicleInspectionDto, string>(
    vehicleInspectionService.approve,
  );
}

export function useRemoveBapDraftMutation() {
  return useBapMutation<null, string>(vehicleInspectionService.removeDraft);
}
