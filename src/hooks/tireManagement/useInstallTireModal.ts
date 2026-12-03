// src/hooks/tireManagement/useInstallTireModal.ts
import { useMemo, useState } from "react";
import { TIRE_THRESHOLDS } from "@/constants/truck/tireRules";
import type {
  InstallSourceType,
  UseInstallTireModalProps,
} from "@/types/DigitalTwinView/DigitalTwinViewTypes";
import type { TireAsset, WheelPosition } from "@/types/TireManagement/tires";
import {
  addYearsToDateString,
  getTotalPunctureCount,
} from "@/utils/tireManagement/tireCalculations";

/**
 * Membangun objek TireAsset baru saat ban gudang dipasang ke unit truk
 */
function buildMountedWarehouseTire(
  candidate: TireAsset,
  truckUnitCode: string,
  position: WheelPosition,
  currentOdometer: number,
): TireAsset {
  const todayStr = new Date().toISOString().split("T")[0];
  const expiryDate =
    candidate.retreadStatus === "R0"
      ? addYearsToDateString(
          todayStr,
          TIRE_THRESHOLDS.NEW_TIRE_USAGE_EXPIRY_YEARS,
        )
      : candidate.expiryDate;

  return {
    ...candidate,
    currentVehicleId: truckUnitCode,
    currentPosition: position,
    installOdometer: currentOdometer,
    installDate: todayStr,
    expiryDate,
    lastInspectionDate: todayStr,
  };
}

/**
 * Mengelola seluruh state pemilihan sumber ban, validasi Golden Rule, dan aksi submit InstallTireModal
 */
export function useInstallTireModal({
  slot,
  truckUnitCode,
  activeTruckId,
  currentOdometer,
  warehouseTires,
  currentTruckTires,
  truckList,
  onConfirmInstall,
  onMoveTireFromSlot,
  onTransferTireFromOtherTruck,
  onClose,
}: UseInstallTireModalProps) {
  const [sourceType, setSourceType] = useState<InstallSourceType>("WAREHOUSE");
  const [selectedWarehouseTireId, setSelectedWarehouseTireId] =
    useState<string>(warehouseTires[0]?.id ?? "");

  const availableInternalTires = useMemo(() => {
    return currentTruckTires.filter((t) => {
      return t.currentPosition !== slot.position;
    });
  }, [currentTruckTires, slot.position]);

  const [selectedInternalPosition, setSelectedInternalPosition] =
    useState<WheelPosition>(
      availableInternalTires[0]?.currentPosition ?? ("S1" as WheelPosition),
    );

  const otherTrucks = useMemo(() => {
    return truckList.filter((t) => {
      return t.id !== activeTruckId && t.unitCode !== truckUnitCode;
    });
  }, [truckList, activeTruckId, truckUnitCode]);

  const [selectedDonorTruckId, setSelectedDonorTruckId] = useState<string>(
    otherTrucks[0]?.id ?? "",
  );

  // Pastikan ID terpilih selalu valid jika daftar armada/gudang berubah
  const effectiveWarehouseTireId = useMemo(() => {
    const exists = warehouseTires.some((t) => t.id === selectedWarehouseTireId);
    if (exists) {
      return selectedWarehouseTireId;
    }
    return warehouseTires[0]?.id ?? "";
  }, [warehouseTires, selectedWarehouseTireId]);

  const effectiveInternalPosition = useMemo<WheelPosition>(() => {
    const exists = availableInternalTires.some(
      (t) => t.currentPosition === selectedInternalPosition,
    );
    if (exists) {
      return selectedInternalPosition;
    }
    return availableInternalTires[0]?.currentPosition ?? ("S1" as WheelPosition);
  }, [availableInternalTires, selectedInternalPosition]);

  const effectiveDonorTruckId = useMemo(() => {
    const exists = otherTrucks.some((t) => t.id === selectedDonorTruckId);
    if (exists) {
      return selectedDonorTruckId;
    }
    return otherTrucks[0]?.id ?? "";
  }, [otherTrucks, selectedDonorTruckId]);

  const selectedDonorTruck = useMemo(() => {
    return otherTrucks.find((t) => t.id === effectiveDonorTruckId);
  }, [otherTrucks, effectiveDonorTruckId]);

  const availableDonorTires = useMemo(() => {
    return selectedDonorTruck?.tires ?? [];
  }, [selectedDonorTruck]);

  const [selectedDonorTireId, setSelectedDonorTireId] = useState<string>(
    availableDonorTires[0]?.id ?? "",
  );

  const effectiveDonorTireId = useMemo(() => {
    const exists = availableDonorTires.some(
      (t) => t.id === selectedDonorTireId,
    );
    if (exists) {
      return selectedDonorTireId;
    }
    return availableDonorTires[0]?.id ?? "";
  }, [availableDonorTires, selectedDonorTireId]);

  const handleChangeDonorTruckId = (nextTruckId: string) => {
    setSelectedDonorTruckId(nextTruckId);
    const nextDonor = otherTrucks.find((t) => t.id === nextTruckId);
    setSelectedDonorTireId(nextDonor?.tires[0]?.id ?? "");
  };

  const selectedCandidateTire = useMemo<TireAsset | undefined>(() => {
    if (sourceType === "WAREHOUSE") {
      return warehouseTires.find((t) => t.id === effectiveWarehouseTireId);
    }
    if (sourceType === "INTERNAL_SLOT") {
      return availableInternalTires.find(
        (t) => t.currentPosition === effectiveInternalPosition,
      );
    }
    return availableDonorTires.find((t) => t.id === effectiveDonorTireId);
  }, [
    sourceType,
    warehouseTires,
    effectiveWarehouseTireId,
    availableInternalTires,
    effectiveInternalPosition,
    availableDonorTires,
    effectiveDonorTireId,
  ]);

  const isSteerSlot = slot.position === "H1" || slot.position === "H2";

  const isSteerViolation = Boolean(
    isSteerSlot &&
      selectedCandidateTire &&
      selectedCandidateTire.retreadStatus !== "R0" &&
      selectedCandidateTire.retreadStatus !== "R1",
  );

  const isSteerR1Warning = Boolean(
    isSteerSlot &&
      selectedCandidateTire &&
      selectedCandidateTire.retreadStatus === "R1",
  );

  const isCandidateAfkirOrOverPunctured = Boolean(
    selectedCandidateTire &&
      (selectedCandidateTire.retreadStatus === "AFKIR" ||
        getTotalPunctureCount(selectedCandidateTire) >=
          TIRE_THRESHOLDS.MAX_PUNCTURE_BEFORE_AFKIR),
  );

  const isSubmitDisabled =
    !selectedCandidateTire ||
    isSteerViolation ||
    isCandidateAfkirOrOverPunctured;

  const submitButtonLabel = useMemo(() => {
    if (sourceType === "WAREHOUSE") {
      return `Pasang dari Gudang ke ${slot.position}`;
    }
    if (sourceType === "INTERNAL_SLOT") {
      return `Pindahkan dari ${effectiveInternalPosition} ke ${slot.position}`;
    }
    return `Mutasi dari Unit ${selectedDonorTruck?.unitCode || ""} ke ${slot.position}`;
  }, [
    sourceType,
    slot.position,
    effectiveInternalPosition,
    selectedDonorTruck?.unitCode,
  ]);

  const handleSave = () => {
    if (isSubmitDisabled || !selectedCandidateTire) {
      return;
    }

    if (sourceType === "WAREHOUSE") {
      const mountedTire = buildMountedWarehouseTire(
        selectedCandidateTire,
        truckUnitCode,
        slot.position,
        currentOdometer,
      );
      onConfirmInstall(slot.position, mountedTire);
    } else if (sourceType === "INTERNAL_SLOT") {
      if (onMoveTireFromSlot) {
        onMoveTireFromSlot(effectiveInternalPosition, slot.position);
      }
    } else if (sourceType === "OTHER_TRUCK") {
      if (onTransferTireFromOtherTruck && selectedDonorTruck) {
        onTransferTireFromOtherTruck(
          selectedDonorTruck.id,
          selectedCandidateTire.id,
          slot.position,
        );
      }
    }

    onClose();
  };

  return {
    sourceType,
    setSourceType,
    effectiveWarehouseTireId,
    setSelectedWarehouseTireId,
    availableInternalTires,
    effectiveInternalPosition,
    setSelectedInternalPosition,
    otherTrucks,
    effectiveDonorTruckId,
    selectedDonorTruck,
    availableDonorTires,
    effectiveDonorTireId,
    setSelectedDonorTireId,
    handleChangeDonorTruckId,
    selectedCandidateTire,
    isSteerViolation,
    isSteerR1Warning,
    isCandidateAfkirOrOverPunctured,
    isSubmitDisabled,
    submitButtonLabel,
    handleSave,
  };
}
