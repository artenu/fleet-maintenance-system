// src/hooks/truckCoupling/useCouplingApi.ts
// Halaman Coupling di mode API: daftar semua sasis + aksi rangkai / lepas ke BE.
// Kalau ATMS terhubung, rangkaian mengikuti ATMS dan halaman ini hanya untuk dilihat.
import { getChassisTypeLabel } from "@/constants/truck";
import { useMemo } from "react";
import {
  useCoupleChassisMutation,
  useSyncAtmsMutation,
  useUncoupleChassisMutation,
  useUpdateChassisAxleMutation,
} from "@/hooks/mutations";
import {
  useAllChassisQuery,
  useAllTiresQuery,
  useAtmsStatusQuery,
} from "@/hooks/queries";
import type { ApiError } from "@/lib/api-client";
import type { Notify } from "@/types/SparepartView";
import type {
  ChassisTrailerAsset,
  ChassisType,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import { toAxleConfig, toChassisPool } from "@/utils/apiAdapters";
import { getSyncResult } from "@/utils/truckCoupling/atmsSync";

interface UseCouplingApiProps {
  truckList: TruckFleetTireItem[];
  /** Data hanya diambil saat halaman dibuka */
  isEnabled: boolean;
  notify: Notify;
}

export function useCouplingApi({
  truckList,
  isEnabled,
  notify,
}: UseCouplingApiProps) {
  const chassis = useAllChassisQuery(isEnabled);
  const tires = useAllTiresQuery({ enabled: isEnabled });
  const atms = useAtmsStatusQuery(isEnabled);
  const syncAtms = useSyncAtmsMutation();
  const updateAxle = useUpdateChassisAxleMutation();
  const couple = useCoupleChassisMutation();
  const uncouple = useUncoupleChassisMutation();

  const chassisList = useMemo(
    () => toChassisPool(chassis.data ?? [], tires.data ?? []),
    [chassis.data, tires.data],
  );
  const unitCodeOf = (truckId: string) =>
    truckList.find((truck) => truck.id === truckId)?.unitCode ?? "truk";
  const chassisOf = (truckId: string) =>
    chassisList.find((item) => item.attachedHeadId === truckId);

  const handleCoupleChassis = (
    truckId: string,
    target: ChassisTrailerAsset,
  ) => {
    couple.mutate(
      {
        vehicleId: truckId,
        chassisId: target.id,
        isReplacing: Boolean(chassisOf(truckId)),
      },
      {
        onSuccess: () =>
          notify(
            "success",
            `${target.chassisCode} terpasang di ${unitCodeOf(truckId)}`,
            `Ban sasis ikut tampil di Digital Twin ${unitCodeOf(truckId)}.`,
          ),
        onError: (error: ApiError) =>
          notify("warning", "Sasis gagal dirangkai", error.message),
      },
    );
  };

  const handleUncoupleChassis = (truckId: string) => {
    const code = chassisOf(truckId)?.chassisCode ?? "Sasis";
    uncouple.mutate(truckId, {
      onSuccess: () =>
        notify(
          "success",
          `${code} dilepas dari ${unitCodeOf(truckId)}`,
          "Sasis sekarang standby di pool.",
        ),
      onError: (error: ApiError) =>
        notify("warning", "Sasis gagal dilepas", error.message),
    });
  };

  const handleChangeAxle = (
    target: ChassisTrailerAsset,
    axleType: ChassisType,
  ) => {
    updateAxle.mutate(
      {
        chassisId: target.id,
        axleConfig: toAxleConfig(axleType),
      },
      {
        onSuccess: () =>
          notify(
            "success",
            `${target.chassisCode} sekarang ${getChassisTypeLabel(axleType)}`,
          ),
        onError: (error: ApiError) =>
          notify("warning", "Sumbu & ban sasis gagal diubah", error.message),
      },
    );
  };

  const handleSyncAtms = () => {
    syncAtms.mutate(undefined, {
      onSuccess: (run) => {
        const { type, title, text } = getSyncResult(run);
        notify(type, title, text);
      },
      onError: (error: ApiError) =>
        notify("warning", "Sinkron ATMS gagal", error.message),
    });
  };

  return {
    chassisList,
    atmsStatus: atms.data,
    isSyncingAtms: syncAtms.isPending,
    handleSyncAtms,
    isSavingAxle: updateAxle.isPending,
    handleChangeAxle,
    isLoading: chassis.isLoading || tires.isLoading || atms.isLoading,
    error: chassis.error ?? tires.error ?? atms.error ?? null,
    retry: () => {
      void chassis.refetch();
      void tires.refetch();
      void atms.refetch();
    },
    isSaving: couple.isPending || uncouple.isPending,
    handleCoupleChassis,
    handleUncoupleChassis,
  };
}
