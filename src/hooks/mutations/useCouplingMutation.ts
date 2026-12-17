// Write hooks perangkaian sasis (hook / drop / ganti)
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { atmsService, chassisService } from "@/services";
import type { AtmsSyncRunDto, ChassisAxleConfigDto } from "@/types/apiDtos";

export interface CoupleVariables {
  vehicleId: string;
  chassisId: string;
  /** true = sasis sekarang dilepas dulu (Ganti Sasis) */
  isReplacing: boolean;
}

function useRefreshCoupling() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      [
        queryKeys.atms.all,
        queryKeys.chassis.all,
        queryKeys.vehicles.all,
        queryKeys.fleetHealth.all,
        queryKeys.tires.all,
        queryKeys.serviceSchedule.all,
      ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
    );
}

async function couple({
  vehicleId,
  chassisId,
  isReplacing,
}: CoupleVariables): Promise<null> {
  if (!isReplacing) {
    return chassisService.hook(vehicleId, { chassisId });
  }
  await chassisService.drop(vehicleId);
  try {
    return await chassisService.hook(vehicleId, { chassisId });
  } catch (error) {
    const cause = error as ApiError;
    throw new ApiError(
      cause.status,
      `Sasis lama sudah dilepas, tapi sasis baru belum terpasang: ${cause.message}`,
    );
  }
}

export function useCoupleChassisMutation() {
  const refresh = useRefreshCoupling();
  return useMutation<null, ApiError, CoupleVariables>({
    mutationFn: couple,
    // juga saat gagal: "Ganti Sasis" bisa berhenti setelah sasis lama dilepas
    onSettled: async () => {
      await refresh();
    },
  });
}

export interface UpdateChassisAxleVariables {
  chassisId: string;
  axleConfig: ChassisAxleConfigDto;
}

/** Ubah jumlah sumbu sasis (Admin) */
export function useUpdateChassisAxleMutation() {
  const refresh = useRefreshCoupling();
  return useMutation<null, ApiError, UpdateChassisAxleVariables>({
    mutationFn: ({ chassisId, axleConfig }) =>
      chassisService.updateAxle(chassisId, axleConfig),
    onSuccess: async () => {
      await refresh();
    },
  });
}

/** Ambil data terbaru dari ATMS sekarang (Admin) */
export function useSyncAtmsMutation() {
  const refresh = useRefreshCoupling();
  return useMutation<AtmsSyncRunDto, ApiError>({
    mutationFn: () => atmsService.sync(),
    onSettled: async () => {
      await refresh();
    },
  });
}

export function useUncoupleChassisMutation() {
  const refresh = useRefreshCoupling();
  return useMutation<null, ApiError, string>({
    mutationFn: (vehicleId) => chassisService.drop(vehicleId),
    onSettled: async () => {
      await refresh();
    },
  });
}
