// src/components/digitalTwin/inspection/TireInspectionFormContent.tsx
import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/common";
import { useTireInspectionForm } from "@/hooks/inspection";
import type {
  SaveInspectionHandler,
  TireInspectionFormContentProps,
} from "@/types/DigitalTwinView/DigitalTwinViewTypes";
import InspectionDamageSection from "./InspectionDamageSection";
import InspectionIdentitySection from "./InspectionIdentitySection";
import InspectionMeasurementsSection from "./InspectionMeasurementsSection";
import InspectionPhotoSection from "./InspectionPhotoSectionModal";
import InspectionRecommendationSection from "./InspectionRecommendationSection";
import InspectionStatusHeader from "./InspectionStatusHeader";

/**
 * Konten Form Inspeksi Roda Lapangan (Key-based reset saat posisi/ban berubah)
 */
export default function TireInspectionFormContent({
  onClose,
  slot,
  currentOdometer,
  onSaveInspection,
  onSaveAndNext,
}: TireInspectionFormContentProps) {
  const tire = slot.tire;
  const {
    previewPhotoIndex,
    setPreviewPhotoIndex,
    serialNumber,
    setSerialNumber,
    brand,
    setBrand,
    customBrand,
    setCustomBrand,
    retreadStatus,
    setRetreadStatus,
    inspectionDate,
    setInspectionDate,
    odometer,
    setOdometer,
    pressurePsi,
    setPressurePsi,
    treadDepthMm,
    setTreadDepthMm,
    physicalPercent,
    setPhysicalPercent,
    visualDamages,
    toggleDamage,
    punctureByCycle,
    handleChangePunctureForCycle,
    totalPunctures,
    isAfkirMandatory,
    actionRecommendation,
    setActionRecommendation,
    notes,
    setNotes,
    photoPreviews,
    handlePhotoCapture,
    handleDeletePhoto,
    isPhysicalCritical,
    isSteerViolation,
    isSteerRetreadWarning,
    liveStatus,
    buildUpdatedTire,
    isSteer,
  } = useTireInspectionForm({
    tire,
    axleType: slot.axleType,
    currentOdometer,
  });

  const [isSaving, setIsSaving] = useState<boolean>(false);

  /** Simpan; saat ditolak BE form tetap terbuka */
  const save = async (handler: SaveInspectionHandler): Promise<boolean> => {
    setIsSaving(true);
    const result = await handler(buildUpdatedTire(), odometer);
    setIsSaving(false);
    return result !== false;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (await save(onSaveInspection)) {
      onClose();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-xs">
      <InspectionStatusHeader
        liveStatus={liveStatus}
        axleType={slot.axleType}
        kmElapsed={slot.kmElapsed}
        pressurePsi={pressurePsi}
        isSteerViolation={isSteerViolation}
        isSteerRetreadWarning={isSteerRetreadWarning}
        isPhysicalCritical={isPhysicalCritical}
        isAfkirMandatory={isAfkirMandatory}
        totalPunctures={totalPunctures}
        position={slot.position}
        retreadStatus={retreadStatus}
      />

      <InspectionIdentitySection
        serialNumber={serialNumber}
        onChangeSerialNumber={setSerialNumber}
        brand={brand}
        onChangeBrand={setBrand}
        customBrand={customBrand}
        onChangeCustomBrand={setCustomBrand}
        retreadStatus={retreadStatus}
        onChangeRetreadStatus={setRetreadStatus}
        inspectionDate={inspectionDate}
        onChangeInspectionDate={setInspectionDate}
        isSteer={isSteer}
        isAfkirMandatory={isAfkirMandatory}
        totalPunctures={totalPunctures}
      />

      <InspectionMeasurementsSection
        odometer={odometer}
        onChangeOdometer={setOdometer}
        pressurePsi={pressurePsi}
        onChangePressurePsi={setPressurePsi}
        treadDepthMm={treadDepthMm}
        onChangeTreadDepthMm={setTreadDepthMm}
        physicalPercent={physicalPercent}
        onChangePhysicalPercent={setPhysicalPercent}
      />

      <InspectionDamageSection
        visualDamages={visualDamages}
        onToggleDamage={toggleDamage}
        punctureByCycle={punctureByCycle}
        currentRetreadStatus={retreadStatus}
        onChangePunctureForCycle={handleChangePunctureForCycle}
        totalPunctures={totalPunctures}
      />

      <InspectionPhotoSection
        photoPreviews={photoPreviews}
        onPhotoCapture={handlePhotoCapture}
        onDeletePhoto={handleDeletePhoto}
        previewPhotoIndex={previewPhotoIndex}
        onOpenFullPreview={(idx) => setPreviewPhotoIndex(idx)}
        onCloseFullPreview={() => setPreviewPhotoIndex(null)}
        serialNumber={serialNumber}
      />

      <InspectionRecommendationSection
        actionRecommendation={actionRecommendation}
        onChangeActionRecommendation={setActionRecommendation}
        notes={notes}
        onChangeNotes={setNotes}
      />

      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <Button variant="outline" type="button" onClick={onClose}>
          Tutup
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="secondary" type="submit" isLoading={isSaving}>
            Simpan Roda Ini
          </Button>
          {onSaveAndNext && (
            <Button
              variant="primary"
              type="button"
              icon={ArrowRight}
              iconPosition="right"
              isLoading={isSaving}
              onClick={() => void save(onSaveAndNext)}>
              Simpan & Roda Berikutnya
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
