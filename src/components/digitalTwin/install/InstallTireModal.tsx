// src/components/digitalTwin/install/InstallTireModal.tsx
import { CheckCircle2 } from "lucide-react";
import { Button, Modal } from "@/components/common";
import { useInstallTireModal } from "@/hooks/tireManagement";
import type {
  InstallTireModalContentProps,
  InstallTireModalProps,
} from "@/types/DigitalTwinView/DigitalTwinViewTypes";
import CandidateTirePreviewCard from "./CandidateTirePreviewCard";
import InstallSourceSections from "./InstallSourceSections";
import InstallSourceTabs from "./InstallSourceTabs";

/**
 * Konten form pemasangan / mutasi ban yang otomatis di-reset tiap slot atau modal dibuka ulang
 */
function InstallTireModalContent({
  onClose,
  slot,
  truckUnitCode,
  activeTruckId,
  currentOdometer,
  warehouseTires = [],
  currentTruckTires = [],
  truckList = [],
  onConfirmInstall,
  onMoveTireFromSlot,
  onTransferTireFromOtherTruck,
}: InstallTireModalContentProps) {
  const {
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
  } = useInstallTireModal({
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
  });

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Pasang / Tukar Ban ke Slot ${slot.position} • Unit ${truckUnitCode}`}
      description="Pilih sumber ban: dari stok gudang pool, pindahkan dari roda lain, atau ambil dari unit truk lain"
      size="2xl"
      footer={
        <div className="flex justify-end gap-2 w-full pt-2">
          <Button variant="outline" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            disabled={isSubmitDisabled}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold">
            <CheckCircle2 size={14} className="mr-1.5" />
            <span>{submitButtonLabel}</span>
          </Button>
        </div>
      }>
      <div className="space-y-4 text-xs">
        <InstallSourceTabs
          sourceType={sourceType}
          onChangeSourceType={setSourceType}
          warehouseCount={warehouseTires.length}
          internalTireCount={availableInternalTires.length}
          otherTruckCount={otherTrucks.length}
        />

        <InstallSourceSections
          sourceType={sourceType}
          truckUnitCode={truckUnitCode}
          targetPosition={slot.position}
          warehouseTires={warehouseTires}
          selectedWarehouseTireId={effectiveWarehouseTireId}
          onChangeWarehouseTireId={setSelectedWarehouseTireId}
          availableInternalTires={availableInternalTires}
          selectedInternalPosition={effectiveInternalPosition}
          onChangeInternalPosition={setSelectedInternalPosition}
          otherTrucks={otherTrucks}
          selectedDonorTruckId={effectiveDonorTruckId}
          selectedDonorTruckUnitCode={selectedDonorTruck?.unitCode}
          availableDonorTires={availableDonorTires}
          selectedDonorTireId={effectiveDonorTireId}
          onChangeDonorTruckId={handleChangeDonorTruckId}
          onChangeDonorTireId={setSelectedDonorTireId}
        />

        {selectedCandidateTire && (
          <CandidateTirePreviewCard
            candidateTire={selectedCandidateTire}
            targetPosition={slot.position}
            currentOdometer={currentOdometer}
            isSteerViolation={isSteerViolation}
            isSteerR1Warning={isSteerR1Warning}
            isCandidateAfkirOrOverPunctured={isCandidateAfkirOrOverPunctured}
          />
        )}
      </div>
    </Modal>
  );
}

/**
 * Modal Pasang / Tukar Ban pada slot roda Digital Twin
 */
export default function InstallTireModal({
  isOpen,
  slot,
  truckUnitCode,
  ...rest
}: InstallTireModalProps) {
  if (!isOpen || !slot) {
    return null;
  }

  return (
    <InstallTireModalContent
      key={`${truckUnitCode}-${slot.position}`}
      slot={slot}
      truckUnitCode={truckUnitCode}
      {...rest}
    />
  );
}
