// src/components/digitalTwin/modals/DigitalTwinModals.tsx
import { AlertTriangle } from "lucide-react";
import { Button, Modal } from "@/components/common";
import type { DigitalTwinModalsProps } from "@/types/DigitalTwinView/DigitalTwinViewTypes";
import { InstallTireModal } from "../install";
import MechanicOverrideModal from "./MechanicOverrideModal";

/**
 * Kumpulan dialog/modal pada halaman Digital Twin (Override Mekanik, Golden Rule, Preview Foto, & Pasang Ban)
 */
export default function DigitalTwinModals({
  activeTruck,
  selectedSlot,
  truckList,
  warehouseTires,
  isSaving,
  isOverrideModalOpen,
  onCloseOverrideModal,
  mechanicName,
  onChangeMechanicName,
  overrideReason,
  onChangeOverrideReason,
  overridePhotoUrl,
  onOverridePhotoCapture,
  onDeleteOverridePhoto,
  overrideError,
  onConfirmOverride,
  spareViolationMsg,
  onCloseSpareViolation,
  previewImage,
  onClosePreviewImage,
  isInstallModalOpen,
  onCloseInstallModal,
  onInstallTire,
  onMoveTireBetweenSlots,
  onTransferTireFromOtherTruck,
}: DigitalTwinModalsProps) {
  return (
    <>
      <MechanicOverrideModal
        isSaving={isSaving}
        isOpen={isOverrideModalOpen}
        onClose={onCloseOverrideModal}
        mechanicName={mechanicName}
        onChangeMechanicName={onChangeMechanicName}
        overrideReason={overrideReason}
        onChangeOverrideReason={onChangeOverrideReason}
        overridePhotoUrl={overridePhotoUrl}
        onOverridePhotoCapture={onOverridePhotoCapture}
        onDeleteOverridePhoto={onDeleteOverridePhoto}
        overrideError={overrideError}
        onSubmit={onConfirmOverride}
      />

      <Modal
        isOpen={Boolean(spareViolationMsg)}
        onClose={onCloseSpareViolation}
        title={
          <span className="flex items-center gap-2 text-rose-600">
            <AlertTriangle size={18} />
            <span>Pelanggaran Golden Rule #1 Ditolak!</span>
          </span>
        }
        size="md"
        footer={
          <Button variant="danger" size="sm" onClick={onCloseSpareViolation}>
            Saya Mengerti
          </Button>
        }>
        <p className="text-xs text-rose-900 leading-relaxed bg-rose-50 p-3.5 rounded-xl border border-rose-200">
          {spareViolationMsg}
        </p>
      </Modal>

      <Modal
        isOpen={Boolean(previewImage)}
        onClose={onClosePreviewImage}
        title={previewImage?.title}
        description={previewImage?.subtitle}
        size="lg">
        {previewImage && (
          <div className="flex items-center justify-center p-2 bg-slate-900 rounded-xl">
            <img
              src={previewImage.url}
              alt="Foto Ukuran Penuh"
              className="max-h-[65vh] w-auto max-w-full rounded-lg object-contain"
            />
          </div>
        )}
      </Modal>

      <InstallTireModal
        isOpen={isInstallModalOpen}
        onClose={onCloseInstallModal}
        slot={selectedSlot}
        truckUnitCode={activeTruck.unitCode}
        activeTruckId={activeTruck.id}
        currentOdometer={activeTruck.currentOdometer}
        warehouseTires={warehouseTires}
        currentTruckTires={activeTruck.tires}
        truckList={truckList}
        onConfirmInstall={(position, tire) => {
          if (onInstallTire) {
            onInstallTire(position, tire);
          }
          onCloseInstallModal();
        }}
        onMoveTireFromSlot={(fromPos, toPos) => {
          if (onMoveTireBetweenSlots) {
            onMoveTireBetweenSlots(fromPos, toPos);
          }
          onCloseInstallModal();
        }}
        onTransferTireFromOtherTruck={(
          sourceTruckId,
          sourceTireId,
          targetPos,
        ) => {
          if (onTransferTireFromOtherTruck) {
            onTransferTireFromOtherTruck(
              sourceTruckId,
              sourceTireId,
              targetPos,
            );
          }
          onCloseInstallModal();
        }}
      />
    </>
  );
}
