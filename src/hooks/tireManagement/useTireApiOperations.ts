// src/hooks/tireManagement/useTireApiOperations.ts
// Aksi Digital Twin ke BE. Bentuk hasilnya sama dengan bagian ban di useFleetMaintenance (mock),
// sehingga App cukup memilih salah satu.
import { useState } from "react";
import {
  useInspectTireMutation,
  useMountTireMutation,
  useMoveTireMutation,
  useOverrideTireMutation,
  useReplaceTireMutation,
  useUnmountTireMutation,
} from "@/hooks/mutations";
import { useLatestTireInspectionQuery } from "@/hooks/queries";
import { TIRE_THRESHOLDS } from "@/constants/truck/tireRules";
import type { ApiError } from "@/lib/api-client";
import type {
  MoveTireDto,
  TireActionResultDto,
  UnmountTireDto,
} from "@/types/apiDtos";
import type {
  RotationResultPayload,
  SourceTireDestination,
} from "@/types/DigitalTwinView/DigitalTwinViewTypes";
import type {
  ChassisTrailerAsset,
  TireAsset,
  TruckFleetTireItem,
  WheelPosition,
  WheelSlotEvaluation,
} from "@/types/TireManagement/tires";
import { toInspectionPayload, withLatestInspection } from "@/utils/apiAdapters";
import { toNewPhotoFiles } from "@/utils/files/dataUrl";
import { evaluateWheelSlot, getNextTirePosition } from "@/utils/tireManagement";

type SlotPosition = MoveTireDto["position"];

interface UseTireApiOperationsProps {
  truckList: TruckFleetTireItem[];
  chassisList: ChassisTrailerAsset[];
  addToast: (
    type: "success" | "warning" | "info",
    title: string,
    description?: string,
  ) => void;
}

const DESTINATIONS: Record<
  SourceTireDestination,
  { code: UnmountTireDto["destination"]; result: string }
> = {
  GUDANG: { code: "WAREHOUSE", result: "Ban lama disimpan di gudang." },
  VULKANISIR: {
    code: "RETREAD",
    result: "Ban lama menunggu PO vulkanisir di Stok & Gudang Ban.",
  },
  AFKIR: { code: "AFKIR", result: "Ban lama masuk Area Afkir." },
};

/** Posisi dari denah selalu slot roda (H/C/S), bukan GUDANG / VULKANISIR / AFKIR */
const toSlot = (position: WheelPosition) => position as SlotPosition;

const findTireAt = (
  truck: TruckFleetTireItem | undefined,
  position: WheelPosition | null,
): TireAsset | null =>
  truck?.tires.find((tire) => tire.currentPosition === position) ?? null;

export function useTireApiOperations({
  truckList,
  chassisList,
  addToast,
}: UseTireApiOperationsProps) {
  const [selectedTruckId, setSelectedTruckId] = useState<string | null>(null);
  const [selectedPosition, setSelectedPosition] =
    useState<WheelPosition | null>(null);

  const mount = useMountTireMutation();
  const unmount = useUnmountTireMutation();
  const move = useMoveTireMutation();
  const replace = useReplaceTireMutation();
  const override = useOverrideTireMutation();
  const inspect = useInspectTireMutation();

  const activeTruck: TruckFleetTireItem | undefined =
    truckList.find((truck) => truck.id === selectedTruckId) ?? truckList[0];
  const selectedTire = findTireAt(activeTruck, selectedPosition);
  const latestInspection = useLatestTireInspectionQuery(
    selectedTire?.id ?? null,
  );

  /** Dihitung dari data terbaru, jadi panel detail ikut berubah setelah aksi */
  const getSelectedSlot = (): WheelSlotEvaluation | null => {
    if (!activeTruck || !selectedPosition) {
      return null;
    }
    const slot = evaluateWheelSlot(
      selectedPosition,
      selectedTire,
      activeTruck.currentOdometer,
    );
    return {
      ...slot,
      tire: selectedTire
        ? withLatestInspection(selectedTire, latestInspection.data)
        : null,
    };
  };

  const setSelectedSlot = (slot: WheelSlotEvaluation | null) => {
    setSelectedPosition(slot?.position ?? null);
  };

  /** Jalankan aksi + toast; `false` jika BE menolak */
  const run = async (
    action: Promise<TireActionResultDto | null>,
    title: string,
    detail?: string,
  ): Promise<boolean> => {
    try {
      const result = await action;
      const warnings = result?.warnings ?? [];
      addToast(
        warnings.length > 0 ? "warning" : "success",
        title,
        [detail, ...warnings].filter(Boolean).join(" "),
      );
      return true;
    } catch (error) {
      addToast("warning", "Perubahan ban ditolak", (error as ApiError).message);
      return false;
    }
  };

  const moveTo = async (
    tireId: string,
    position: WheelPosition,
    notes: string,
    title: string,
  ): Promise<void> => {
    if (!activeTruck) {
      return;
    }
    await run(
      move.mutateAsync({
        tireId,
        payload: {
          vehicleId: activeTruck.id,
          position: toSlot(position),
          notes,
        },
      }),
      title,
    );
  };

  const removeTire = (
    tire: TireAsset,
    destination: SourceTireDestination,
    notes: string,
  ) =>
    run(
      unmount.mutateAsync({
        tireId: tire.id,
        payload: { destination: DESTINATIONS[destination].code, notes },
      }),
      `Ban ${tire.serialNumber} dilepas`,
      DESTINATIONS[destination].result,
    );

  const replaceTire = (
    tire: TireAsset,
    replacement: TireAsset,
    destination: SourceTireDestination,
    notes: string,
  ) =>
    run(
      replace.mutateAsync({
        tireId: tire.id,
        payload: {
          replacementTireId: replacement.id,
          sourceDestination: DESTINATIONS[destination].code,
          notes,
        },
      }),
      `Ban ${tire.currentPosition} diganti ${replacement.serialNumber}`,
      DESTINATIONS[destination].result,
    );

  const handleExecuteRotation = (payload: RotationResultPayload) => {
    const { mode, sourceTire, sourcePosition, targetPosition, reason } =
      payload;
    const destination = payload.sourceTireDestination ?? "GUDANG";

    if (mode === "REMOVE_ONLY") {
      void removeTire(sourceTire, destination, reason);
      return;
    }
    if (mode === "SWAP_POSITION" && targetPosition) {
      void moveTo(
        sourceTire.id,
        targetPosition,
        reason,
        `Ban ${sourceTire.serialNumber} dipindah ${sourcePosition} ➔ ${targetPosition}`,
      );
      return;
    }
    if (payload.warehouseTireToInstall) {
      void replaceTire(
        sourceTire,
        payload.warehouseTireToInstall,
        destination,
        reason,
      );
    }
  };

  const handleInstallTire = (position: WheelPosition, tire: TireAsset) => {
    if (!activeTruck) {
      return;
    }
    void run(
      mount.mutateAsync({
        tireId: tire.id,
        payload: { vehicleId: activeTruck.id, position: toSlot(position) },
      }),
      `Ban ${tire.serialNumber} terpasang di ${position}`,
    );
  };

  const handleMoveTireBetweenSlots = (
    fromPosition: WheelPosition,
    toPosition: WheelPosition,
  ) => {
    const tire = findTireAt(activeTruck, fromPosition);
    if (tire) {
      void moveTo(
        tire.id,
        toPosition,
        "Pindah posisi dalam unit",
        `Ban ${tire.serialNumber} dipindah ${fromPosition} ➔ ${toPosition}`,
      );
    }
  };

  const handleTransferTireFromOtherTruck = (
    sourceTruckId: string,
    sourceTireId: string,
    targetPosition: WheelPosition,
  ) => {
    const donorCode =
      truckList.find((truck) => truck.id === sourceTruckId)?.unitCode ??
      "unit lain";
    void moveTo(
      sourceTireId,
      targetPosition,
      `Mutasi dari ${donorCode}`,
      `Ban dari ${donorCode} terpasang di ${targetPosition}`,
    );
  };

  const handleEmergencySwapSpare = (position: WheelPosition) => {
    const tire = findTireAt(activeTruck, position);
    if (!tire) {
      return;
    }
    if (!findTireAt(activeTruck, "S1")) {
      addToast("warning", "Ban serep S1 kosong", "Tidak ada ban untuk ditukar.");
      return;
    }
    void moveTo(
      tire.id,
      "S1",
      "Tukar darurat dengan ban serep",
      `Ban ${position} ditukar dengan serep S1`,
    );
  };

  const handleRemoveTireToAfkir = (
    position: WheelPosition,
    reason?: string,
  ) => {
    const tire = findTireAt(activeTruck, position);
    if (tire) {
      void removeTire(tire, "AFKIR", reason ?? "Dilepas & diafkirkan");
    }
  };

  // BE mencatat pemberi toleransi dari akun yang login; nama dari form hanya dipakai mock
  const handleApplyMechanicOverride = async (
    position: WheelPosition,
    _mechanicName: string,
    reason: string,
    photoUrl?: string,
  ): Promise<boolean> => {
    const tire = findTireAt(activeTruck, position);
    if (!tire) {
      return false;
    }
    const photos = toNewPhotoFiles(
      photoUrl ? [photoUrl] : [],
      `toleransi-${tire.serialNumber}`,
    );
    return run(
      override.mutateAsync({
        tireId: tire.id,
        payload: {
          reason,
          photos,
          extraKm: TIRE_THRESHOLDS.MECHANIC_OVERRIDE_KM,
        },
      }),
      `Toleransi +5.000 KM aktif untuk ${tire.serialNumber}`,
    );
  };

  const handleSaveInspection = (
    tire: TireAsset,
    odometerKm: number,
  ): Promise<boolean> => {
    const photos = toNewPhotoFiles(
      tire.photoEvidenceUrls ?? [],
      `inspeksi-${tire.serialNumber}`,
    );
    return run(
      inspect.mutateAsync({
        tireId: tire.id,
        payload: { ...toInspectionPayload(tire, odometerKm), photos },
      }),
      `Inspeksi ${tire.currentPosition} tersimpan`,
      `Ban ${tire.serialNumber}, fisik ${tire.lastInspectionPercent}%.`,
    );
  };

  const handleSaveAndNext = async (
    tire: TireAsset,
    odometerKm: number,
  ): Promise<boolean> => {
    const isSaved = await handleSaveInspection(tire, odometerKm);
    if (isSaved && activeTruck) {
      const chassis = chassisList.find(
        (c) => c.attachedHeadId === activeTruck.id,
      );
      setSelectedPosition(
        getNextTirePosition(
          tire.currentPosition,
          chassis?.type ?? activeTruck.chassisType,
          activeTruck.tires,
        ),
      );
    }
    return isSaved;
  };

  return {
    activeTruck,
    setSelectedTruckId,
    selectedSlot: getSelectedSlot(),
    setSelectedSlot,
    isSaving: [mount, unmount, move, replace, override, inspect].some(
      (mutation) => mutation.isPending,
    ),
    handleExecuteRotation,
    handleInstallTire,
    handleMoveTireBetweenSlots,
    handleTransferTireFromOtherTruck,
    handleEmergencySwapSpare,
    handleRemoveTireToAfkir,
    handleApplyMechanicOverride,
    handleSaveInspection,
    handleSaveAndNext,
  };
}
