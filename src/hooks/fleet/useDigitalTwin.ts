// src/hooks/fleet/useDigitalTwin.ts
import { useState, useMemo } from "react";
import type { FormEvent } from "react";
import { useCurrentUser } from "@/hooks/auth";
import { formatActorBadge } from "@/types/auth/auth";
import type {
  PendingTireTruckItem,
  PhotoPreviewState,
  UseDigitalTwinProps,
} from "@/types/DigitalTwinView/DigitalTwinViewTypes";
import type { SearchableOption } from "@/types/components/forms/formsTypes";
import {
  getActiveWheelPositions,
  getCriticalSlots,
  getInstalledActiveTires,
} from "@/utils/tireManagement/wheelLayout";

export function useDigitalTwin({
  activeTruck,
  chassisList = [],
  truckList = [],
  selectedSlot,
  isBobTail,
  chassisType,
  onEmergencySwapSpare,
  onApplyMechanicOverride,
  onRemoveTireToAfkir,
}: UseDigitalTwinProps) {
  const currentUser = useCurrentUser();
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);
  // Modal Preview Foto
  const [previewImage, setPreviewImage] = useState<PhotoPreviewState | null>(
    null,
  );

  // Modal Toleransi Mekanik (+5.000 KM Override)
  const [isOverrideModalOpen, setIsOverrideModalOpen] =
    useState<boolean>(false);
  const [mechanicName, setMechanicName] = useState<string>(
    formatActorBadge(currentUser),
  );
  const [overrideReason, setOverrideReason] = useState<string>(
    "Fisik kembangan masih tebal (>60%) & merata, rute operasional jalan tol datar",
  );
  const [overridePhotoUrl, setOverridePhotoUrl] = useState<string | null>(null);
  const [overrideError, setOverrideError] = useState<string | null>(null);

  // Modal Peringatan Pelanggaran Swap Serep
  const [spareViolationMsg, setSpareViolationMsg] = useState<string | null>(
    null,
  );

  // Data ban serep S1
  const spareTire = useMemo(() => {
    return activeTruck.tires.find((t) => t.currentPosition === "S1");
  }, [activeTruck.tires]);

  const handleOverridePhotoCapture = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setOverridePhotoUrl(reader.result as string);
      setOverrideError(null);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleDeleteOverridePhoto = () => {
    setOverridePhotoUrl(null);
  };

  const handleOpenOverrideModal = () => {
    setOverridePhotoUrl(null);
    setOverrideError(null);
    setIsOverrideModalOpen(true);
  };

  // Handler Aksi Tukar Ban Serep (Golden Rule #1: Steer izinkan R0 & R1 + Warning R1!)
  const handleQuickSwapSpare = () => {
    if (!selectedSlot || !selectedSlot.tire) {
      return;
    }

    const isSteer =
      selectedSlot.position === "H1" || selectedSlot.position === "H2";

    // Validasi: Steer hanya boleh R0 (Baru) atau R1 (1x Vulkanisir)
    if (
      isSteer &&
      spareTire &&
      spareTire.retreadStatus !== "R0" &&
      spareTire.retreadStatus !== "R1"
    ) {
      setSpareViolationMsg(
        `DILARANG KERAS (Golden Rule #1): Ban serep S1 berstatus ${spareTire.retreadStatus}. Gandar Kemudi (Steer ${selectedSlot.position}) hanya diizinkan ban baru (R0) atau 1x vulkanisir (R1) demi keselamatan manuver kemudi di jalan raya!`,
      );
      return;
    }

    const r1SteerWarning =
      isSteer && spareTire && spareTire.retreadStatus === "R1"
        ? "\n\n⚠️ PERINGATAN STEER (R1): Ban serep S1 adalah ban 1x vulkanisir (R1). Memasang ban vulkanisir di Steer depan memerlukan pengawasan ekstra dan disarankan segera diganti ban baru (R0)."
        : "";

    if (
      window.confirm(
        `Konfirmasi Emergency Roadside Swap:\nTukar posisi ban ${selectedSlot.position} (${selectedSlot.tire.serialNumber}) dengan Ban Serep S1 (${spareTire ? spareTire.serialNumber : "Kosong"})?${r1SteerWarning}`,
      )
    ) {
      onEmergencySwapSpare(selectedSlot.position);
    }
  };

  // Handler Konfirmasi Toleransi Mekanik (Wajib Bukti Foto)
  const handleConfirmOverride = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) {
      return;
    }

    if (!overridePhotoUrl) {
      setOverrideError(
        "Bukti foto kondisi fisik ban wajib dilampirkan untuk menyetujui toleransi +5.000 KM!",
      );
      return;
    }

    const isApplied = await onApplyMechanicOverride(
      selectedSlot.position,
      mechanicName,
      overrideReason,
      overridePhotoUrl,
    );
    if (isApplied === false) {
      return;
    }
    setOverridePhotoUrl(null);
    setOverrideError(null);
    setIsOverrideModalOpen(false);
  };

  // Evaluasi Kelayakan Jalan Armada (Dispatch Readiness)
  // Hanya posisi roda aktif sesuai layout (S1 / ban serep tidak dihitung)
  const activePositions = useMemo(() => {
    return getActiveWheelPositions(isBobTail, chassisType);
  }, [isBobTail, chassisType]);

  const installedTiresCount = useMemo(() => {
    return getInstalledActiveTires(activeTruck.tires, activePositions).length;
  }, [activeTruck.tires, activePositions]);

  const criticalTires = useMemo(() => {
    return getCriticalSlots(
      activeTruck.tires,
      activePositions,
      activeTruck.currentOdometer,
    );
  }, [activeTruck.tires, activePositions, activeTruck.currentOdometer]);

  const hasNoTires = activeTruck.tires.length === 0;
  const expectedTiresCount = activePositions.length;
  const missingTiresCount = Math.max(
    0,
    expectedTiresCount - installedTiresCount,
  );
  const isTiresIncomplete = !hasNoTires && missingTiresCount > 0;

  // GROUNDED jika: belum ada ban, ada ban kritis, atau ban belum lengkap
  const isGrounded =
    hasNoTires || criticalTires.length > 0 || isTiresIncomplete;

  const readinessPercent = hasNoTires
    ? 0
    : Math.round(
        ((installedTiresCount - criticalTires.length) / expectedTiresCount) *
          100,
      );

  // Pemindaian armada untuk unit baru (0 ban) atau ban belum lengkap
  const pendingTireTrucks = useMemo<PendingTireTruckItem[]>(() => {
    return truckList
      .map((truck) => {
        const attachedChassis = chassisList.find(
          (c) => c.attachedHeadId === truck.id,
        );
        const isTruckBobtail = !attachedChassis;
        const configType = attachedChassis?.type || truck.chassisType;
        const positions = getActiveWheelPositions(isTruckBobtail, configType);
        const expectedCount = positions.length;
        const installedCount = getInstalledActiveTires(
          truck.tires,
          positions,
        ).length;
        const truckHasNoTires = truck.tires.length === 0;
        const isIncomplete = !truckHasNoTires && installedCount < expectedCount;

        if (!truckHasNoTires && !isIncomplete) {
          return null;
        }

        return {
          truck,
          hasNoTires: truckHasNoTires,
          isIncomplete,
          installedCount,
          expectedCount,
          missingCount: Math.max(0, expectedCount - installedCount),
        };
      })
      .filter((item): item is PendingTireTruckItem => Boolean(item));
  }, [truckList, chassisList]);

  const truckSelectOptions = useMemo<SearchableOption[]>(() => {
    return truckList.map((truck) => {
      const attachedChassis = chassisList.find(
        (c) => c.attachedHeadId === truck.id,
      );
      const statusLabel = attachedChassis
        ? `${attachedChassis.lengthCategory} (${attachedChassis.chassisCode})`
        : "Bobtail (6 Ban)";

      return {
        value: truck.id,
        label: `${truck.unitCode} (${truck.plateNumber}) • ${statusLabel}`,
      };
    });
  }, [truckList, chassisList]);

  const handleRemoveSelectedTireToAfkir =
    onRemoveTireToAfkir && selectedSlot?.tire
      ? () => {
          const targetTire = selectedSlot.tire;
          if (!targetTire) {
            return;
          }
          const confirmed = window.confirm(
            `Konfirmasi Afkir & Lepas Ban:\nKeluarkan ban ${targetTire.serialNumber} dari posisi ${selectedSlot.position} (${activeTruck.unitCode}) dan masukkan ke Area Afkir/Scrap Gudang?`,
          );
          if (confirmed) {
            onRemoveTireToAfkir(
              selectedSlot.position,
              `Dilepas & diafkirkan dari slot ${selectedSlot.position} unit ${activeTruck.unitCode}`,
            );
          }
        }
      : undefined;

  return {
    isInstallModalOpen,
    setIsInstallModalOpen,
    previewImage,
    setPreviewImage,
    isOverrideModalOpen,
    setIsOverrideModalOpen,
    mechanicName,
    setMechanicName,
    overrideReason,
    setOverrideReason,
    overridePhotoUrl,
    overrideError,
    handleOverridePhotoCapture,
    handleDeleteOverridePhoto,
    handleOpenOverrideModal,
    spareViolationMsg,
    setSpareViolationMsg,
    spareTire,
    handleQuickSwapSpare,
    handleConfirmOverride,
    handleRemoveSelectedTireToAfkir,
    criticalTires,
    isGrounded,
    hasNoTires,
    readinessPercent,
    expectedTiresCount,
    installedTiresCount,
    missingTiresCount,
    isTiresIncomplete,
    pendingTireTrucks,
    truckSelectOptions,
  };
}
