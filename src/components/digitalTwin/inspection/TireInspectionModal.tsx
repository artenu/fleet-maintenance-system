// src/components/digitalTwin/inspection/TireInspectionModal.tsx
import { Modal } from "@/components/common";
import type { TireInspectionModalProps } from "@/types/DigitalTwinView/DigitalTwinViewTypes";
import type { TireAsset, WheelSlotEvaluation } from "@/types/TireManagement/tires";
import InspectionModalTitle from "./InspectionModalTitle";
import TireInspectionFormContent from "./TireInspectionFormContent";

/**
 * Modal Dialog Inspeksi Ban Fisik Lapangan (Key-based reset)
 */
export default function TireInspectionModal({
  isOpen,
  onClose,
  slot,
  truckUnitCode,
  currentOdometer,
  onSaveInspection,
  onSaveAndNext,
}: TireInspectionModalProps) {
  if (!isOpen || !slot || !slot.tire) {
    return null;
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="full"
      title={
        <InspectionModalTitle
          truckUnitCode={truckUnitCode}
          position={slot.position}
        />
      }>
      <TireInspectionFormContent
        key={`${slot.position}-${slot.tire.id}`}
        onClose={onClose}
        slot={slot as WheelSlotEvaluation & { tire: TireAsset }}
        truckUnitCode={truckUnitCode}
        currentOdometer={currentOdometer}
        onSaveInspection={onSaveInspection}
        onSaveAndNext={onSaveAndNext}
      />
    </Modal>
  );
}
