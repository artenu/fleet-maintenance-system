// src/components/vehicleInspection/DriverPhotoConfirmation.tsx
import { type ChangeEvent } from "react";
import type {
  BapFormState,
  BapMetrics,
  InspectionTab,
} from "@/types/VehicleInspection";
import {
  DriverPhotoUploadCard,
  FitForDispatchCard,
  BapSignaturesCard,
  ConfirmationActionBar,
} from "./confirmation";

export interface DriverPhotoConfirmationProps {
  form: BapFormState;
  headMechanicName: string;
  onPhotoCapture: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: () => void;
  onChangeOverallNotes: (notes: string) => void;
  metrics: BapMetrics;
  onSelectTab: (tab: InspectionTab) => void;
  isSubmitted: boolean;
  isSaving: boolean;
  onSaveDraft?: () => void;
  onSubmit: () => void;
  onReset: () => void;
  submitLabel?: string;
}

/**
 * Komponen Seksi 4: SOP Foto Supir, Status Kelayakan Jalan, Pengesahan BAP 3 Pihak, dan Aksi Simpan
 */
export default function DriverPhotoConfirmation({
  form,
  headMechanicName,
  onPhotoCapture,
  onRemovePhoto,
  onChangeOverallNotes,
  metrics,
  onSelectTab,
  isSubmitted,
  isSaving,
  onSaveDraft,
  onSubmit,
  onReset,
  submitLabel,
}: DriverPhotoConfirmationProps) {
  return (
    <div className="space-y-4">
      {/* 1. SOP Wajib: Unggah & Pratinjau Foto Supir di Depan Truk */}
      <DriverPhotoUploadCard
        header={form.header}
        driverPhotoUrl={form.driverPhotoUrl}
        onPhotoCapture={onPhotoCapture}
        onRemovePhoto={onRemovePhoto}
      />

      {/* 2. Ringkasan Kelayakan Jalan Unit (Fit for Operation) & Catatan Akhir */}
      <FitForDispatchCard
        metrics={metrics}
        overallNotes={form.overallNotes}
        onChangeOverallNotes={onChangeOverallNotes}
      />

      {/* 3. Kolom Pengesahan 3 Pihak (Supir, Mekanik/Surveyor, Kepala Bengkel) */}
      <BapSignaturesCard
        header={form.header}
        headMechanicName={headMechanicName}
      />

      {/* 4. Tombol Aksi Akhir Submit & Reset BAP */}
      <ConfirmationActionBar
        gaps={metrics.gaps}
        onSelectTab={onSelectTab}
        isSubmitted={isSubmitted}
        isSaving={isSaving}
        onSaveDraft={onSaveDraft}
        onSubmit={onSubmit}
        onReset={onReset}
        submitLabel={submitLabel}
      />
    </div>
  );
}
