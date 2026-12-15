// src/views/DigitalTwinView.tsx
import {
  DigitalTwinMetrics,
  DigitalTwinModals,
  DigitalTwinUnitSwitcher,
  FleetReadinessBanner,
  PendingFleetTiresBanner,
  SelectedWheelDetailCard,
  TruckTireSetupBanner,
  WheelLayoutVisualizer,
} from "@/components/digitalTwin";
import { Container } from "@/components/layout";
import { useDigitalTwin } from "@/hooks/fleet";
import type { DigitalTwinViewProps } from "@/types/DigitalTwinView/DigitalTwinViewTypes";

export default function DigitalTwinView({
  activeTruck,
  chassisList = [],
  warehouseTires = [],
  truckList = [],
  onSelectTruck,
  isSaving = false,
  selectedSlot,
  onSelectSlot,
  onOpenInspection,
  onOpenRotation,
  onEmergencySwapSpare,
  onApplyMechanicOverride,
  onInstallTire,
  onMoveTireBetweenSlots,
  onTransferTireFromOtherTruck,
  onRemoveTireToAfkir,
}: DigitalTwinViewProps) {
  const activeChassis = chassisList.find(
    (c) => c.attachedHeadId === activeTruck.id,
  );
  const isBobTail = !activeChassis;
  const currentChassisType = activeChassis?.type || activeTruck.chassisType;
  const currentLengthCategory =
    activeChassis?.lengthCategory || activeTruck.capacity;

  const {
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
    handleQuickSwapSpare,
    handleConfirmOverride,
    handleRemoveSelectedTireToAfkir,
    criticalTires,
    hasNoTires,
    isGrounded,
    readinessPercent,
    expectedTiresCount,
    installedTiresCount,
    missingTiresCount,
    isTiresIncomplete,
    pendingTireTrucks,
    truckSelectOptions,
  } = useDigitalTwin({
    activeTruck,
    chassisList,
    truckList,
    selectedSlot,
    isBobTail,
    chassisType: currentChassisType,
    onEmergencySwapSpare,
    onApplyMechanicOverride,
    onRemoveTireToAfkir,
  });

  return (
    <Container className="space-y-4 pb-12 animate-in fade-in duration-200">
      <DigitalTwinUnitSwitcher
        activeTruck={activeTruck}
        totalTrucks={truckList.length}
        truckOptions={truckSelectOptions}
        onSelectTruck={onSelectTruck}
      />

      <PendingFleetTiresBanner
        pendingTrucks={pendingTireTrucks}
        activeTruckId={activeTruck.id}
        warehouseTiresCount={warehouseTires.length}
        onSelectTruck={onSelectTruck}
      />

      <FleetReadinessBanner
        unitCode={activeTruck.unitCode}
        plateNumber={activeTruck.plateNumber}
        isGrounded={isGrounded}
        hasNoTires={hasNoTires}
        criticalTiresCount={criticalTires.length}
        missingTiresCount={missingTiresCount}
        readinessPercent={readinessPercent}
        isBobTail={isBobTail}
        attachedChassisCode={activeChassis?.chassisCode}
        chassisType={currentChassisType}
        chassisLengthCategory={currentLengthCategory}
      />

      <TruckTireSetupBanner
        activeTruck={activeTruck}
        hasNoTires={hasNoTires}
        isTiresIncomplete={isTiresIncomplete}
        isBobTail={isBobTail}
        chassisType={currentChassisType}
        expectedTiresCount={expectedTiresCount}
        installedTiresCount={installedTiresCount}
        missingTiresCount={missingTiresCount}
        warehouseTiresCount={warehouseTires.length}
      />

      <DigitalTwinMetrics
        activeTruck={activeTruck}
        activeChassis={activeChassis}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2">
          <WheelLayoutVisualizer
            key={`${activeTruck.id}-${activeChassis?.id || "bobtail"}-${currentChassisType}`}
            unitCode={activeTruck.unitCode}
            plateNumber={activeTruck.plateNumber}
            brand={activeTruck.brand}
            driver={activeTruck.driver}
            currentOdometer={activeTruck.currentOdometer}
            initialChassisType={currentChassisType}
            attachedChassisCode={activeChassis?.chassisCode}
            chassisLengthCategory={currentLengthCategory}
            tires={activeTruck.tires}
            isBobTail={isBobTail}
            onSelectSlot={onSelectSlot}
          />
        </div>

        <SelectedWheelDetailCard
          isSaving={isSaving}
          selectedSlot={selectedSlot}
          hasNoTires={hasNoTires}
          onOpenInspection={onOpenInspection}
          onOpenRotation={onOpenRotation}
          onQuickSwapSpare={handleQuickSwapSpare}
          onOpenOverrideModal={handleOpenOverrideModal}
          onPreviewPhoto={setPreviewImage}
          onOpenInstallTire={() => setIsInstallModalOpen(true)}
          onRemoveToAfkir={handleRemoveSelectedTireToAfkir}
        />
      </div>

      <DigitalTwinModals
        activeTruck={activeTruck}
        selectedSlot={selectedSlot}
        truckList={truckList}
        warehouseTires={warehouseTires}
        isSaving={isSaving}
        isOverrideModalOpen={isOverrideModalOpen}
        onCloseOverrideModal={() => setIsOverrideModalOpen(false)}
        mechanicName={mechanicName}
        onChangeMechanicName={setMechanicName}
        overrideReason={overrideReason}
        onChangeOverrideReason={setOverrideReason}
        overridePhotoUrl={overridePhotoUrl}
        onOverridePhotoCapture={handleOverridePhotoCapture}
        onDeleteOverridePhoto={handleDeleteOverridePhoto}
        overrideError={overrideError}
        onConfirmOverride={handleConfirmOverride}
        spareViolationMsg={spareViolationMsg}
        onCloseSpareViolation={() => setSpareViolationMsg(null)}
        previewImage={previewImage}
        onClosePreviewImage={() => setPreviewImage(null)}
        isInstallModalOpen={isInstallModalOpen}
        onCloseInstallModal={() => setIsInstallModalOpen(false)}
        onInstallTire={onInstallTire}
        onMoveTireBetweenSlots={onMoveTireBetweenSlots}
        onTransferTireFromOtherTruck={onTransferTireFromOtherTruck}
      />
    </Container>
  );
}
