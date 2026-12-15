// src/hooks/apiData/useCouplingApi.ts
// Halaman Coupling di mode API: daftar semua sasis + aksi rangkai / lepas ke BE
import { useMemo } from "react";
import {
  useCoupleChassisMutation,
  useUncoupleChassisMutation,
} from "@/hooks/mutations";
import { useAllChassisQuery, useAllTiresQuery } from "@/hooks/queries";
import type { ApiError } from "@/lib/api-client";
import type { Notify } from "@/types/SparepartView";
import type {
  ChassisTrailerAsset,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import { toChassisPool } from "@/utils/apiAdapters";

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

  return {
    chassisList,
    isLoading: chassis.isLoading || tires.isLoading,
    error: chassis.error ?? tires.error ?? null,
    retry: () => {
      void chassis.refetch();
      void tires.refetch();
    },
    isSaving: couple.isPending || uncouple.isPending,
    handleCoupleChassis,
    handleUncoupleChassis,
  };
}
