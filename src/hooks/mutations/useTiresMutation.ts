// src/hooks/mutations/useTiresMutation.ts
// TanStack Mutation write hooks (POST/PATCH/DELETE) separated from queries in src/hooks/queries/
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { attachmentService } from "@/services/attachmentService";
import { tireService } from "@/services/tireService";
import type {
  CreateTireBrandDto,
  CreateTireInspectionDto,
  DisposeTireDto,
  MechanicOverrideDto,
  MountTireDto,
  MoveTireDto,
  ReplaceTireDto,
  RequestTireSaleDto,
  TireActionResultDto,
  TireBrandDto,
  TireDto,
  UnmountTireDto,
  UpdateTireDto,
} from "@/types/apiDtos";

export interface DisposeTireVariables {
  tireId: string;
  payload: DisposeTireDto;
}

export interface RequestTireSaleVariables {
  tireId: string;
  payload: RequestTireSaleDto;
}

export interface SaveTireBrandVariables {
  /** null = merk baru */
  id: string | null;
  payload: CreateTireBrandDto;
}

export interface UpdateTireVariables {
  tireId: string;
  payload: UpdateTireDto;
}

interface TireVariables<TPayload> {
  tireId: string;
  payload: TPayload;
}

type WithPhotos<TPayload> = Omit<TPayload, "attachmentIds"> & {
  photos: File[];
};

/** Admin: tambah / ubah merk ban. Batas KM ban & analitik CPK ikut berubah */
export function useSaveTireBrandMutation() {
  const queryClient = useQueryClient();
  return useMutation<TireBrandDto, ApiError, SaveTireBrandVariables>({
    mutationFn: ({ id, payload }) =>
      id
        ? tireService.updateBrand(id, payload)
        : tireService.createBrand(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.tires.all }),
  });
}

/** Ajukan ban AFKIR untuk dijual; Finance mencatat penjualannya */
export function useRequestTireSaleMutation() {
  const queryClient = useQueryClient();
  return useMutation<TireActionResultDto, ApiError, RequestTireSaleVariables>({
    mutationFn: ({ tireId, payload }) =>
      tireService.requestSale(tireId, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.tires.all }),
  });
}

/** Tetapkan status akhir ban afkir (SCRAPPED / SOLD) */
export function useDisposeTireMutation() {
  const queryClient = useQueryClient();
  return useMutation<TireDto, ApiError, DisposeTireVariables>({
    mutationFn: ({ tireId, payload }) => tireService.dispose(tireId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.tires.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.fleetHealth.all }),
      ]);
    },
  });
}

/** Aksi bengkel mengubah ban, kondisi armada, dan (untuk inspeksi) audit bulanan */
function useTireWorkshopMutation<TPayload, TResult>(
  mutationFn: (variables: TireVariables<TPayload>) => Promise<TResult>,
) {
  const queryClient = useQueryClient();
  return useMutation<TResult, ApiError, TireVariables<TPayload>>({
    mutationFn,
    // Juga saat gagal: data bisa sudah diubah pengguna lain
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tires.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.fleetHealth.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.monthlyAudits.all,
      });
    },
  });
}

export const useMountTireMutation = () =>
  useTireWorkshopMutation<MountTireDto, TireActionResultDto>(
    ({ tireId, payload }) => tireService.mount(tireId, payload),
  );

export const useUnmountTireMutation = () =>
  useTireWorkshopMutation<UnmountTireDto, TireActionResultDto>(
    ({ tireId, payload }) => tireService.unmount(tireId, payload),
  );

export const useMoveTireMutation = () =>
  useTireWorkshopMutation<MoveTireDto, TireActionResultDto>(
    ({ tireId, payload }) => tireService.move(tireId, payload),
  );

export const useReplaceTireMutation = () =>
  useTireWorkshopMutation<ReplaceTireDto, TireActionResultDto>(
    ({ tireId, payload }) => tireService.replace(tireId, payload),
  );

/** Toleransi +5.000 KM (foto wajib) */
export const useOverrideTireMutation = () =>
  useTireWorkshopMutation<WithPhotos<MechanicOverrideDto>, TireActionResultDto>(
    async ({ tireId, payload: { photos, ...payload } }) =>
      tireService.override(tireId, {
        ...payload,
        attachmentIds: await attachmentService.uploadAll(
          photos,
          "TIRE_OVERRIDE_PHOTO",
        ),
      }),
  );

export const useInspectTireMutation = () =>
  useTireWorkshopMutation<WithPhotos<CreateTireInspectionDto>, null>(
    async ({ tireId, payload: { photos, ...payload } }) =>
      tireService.inspect(tireId, {
        ...payload,
        attachmentIds: await attachmentService.uploadAll(
          photos,
          "TIRE_INSPECTION_PHOTO",
        ),
      }),
  );

export function useUpdateTireMutation() {
  const queryClient = useQueryClient();
  return useMutation<TireDto, ApiError, UpdateTireVariables>({
    mutationFn: ({ tireId, payload }) => tireService.update(tireId, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.tires.all }),
  });
}
