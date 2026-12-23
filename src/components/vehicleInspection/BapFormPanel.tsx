// src/components/vehicleInspection/BapFormPanel.tsx
import { useState } from "react";
import { ReasonModal } from "@/components/sparepart";
import { useBapPrint, useVehicleInspection } from "@/hooks/inspection";
import type {
  UseVehicleInspectionProps,
  VehicleInspectionViewProps,
} from "@/types/VehicleInspection";
import { formToBapDocument } from "@/utils/vehicleInspection";
import BatteryCheckSection from "./BatteryCheckSection";
import DriverPhotoConfirmation from "./DriverPhotoConfirmation";
import InspectionHeaderCard from "./InspectionHeaderCard";
import PhysicalComponentsSection from "./PhysicalComponentsSection";
import ToolsDocumentSection from "./ToolsDocumentSection";
import {
  BapRevisionBanner,
  BapSubmittedBanner,
  DraftResumeBanner,
  InspectionStepNavigation,
  InspectionStepTabs,
  MonthlyAuditProgressBanner,
  VehicleInspectionHeaderBanner,
} from "./overview";

type BapFormPanelProps = VehicleInspectionViewProps &
  Pick<UseVehicleInspectionProps, "revision" | "onRevisionDone">;

/** Formulir BAP 5 langkah untuk satu unit; dengan `revision` = edit BAP yang sudah dikirim */
export default function BapFormPanel({
  onNavigateToTireInspection,
  onNavigateToScheduling,
  ...props
}: BapFormPanelProps) {
  const bap = useVehicleInspection(props);
  const [isReasonOpen, setIsReasonOpen] = useState(false);
  const { headMechanicName, signerName, printBap } = useBapPrint(
    props.isApi,
    props.notify,
  );
  const { form, activeTab, submittedNumber, revision } = bap;

  const handlePrint = () =>
    printBap(
      formToBapDocument({
        form,
        metrics: bap.metrics,
        number: submittedNumber ?? bap.draftNumber,
        isSubmitted: Boolean(submittedNumber),
        headMechanicName: signerName,
      }),
    );

  const handleSaveRevision = async (reason: string) => {
    const isSaved = await bap.handleSaveRevision(reason);
    if (isSaved) {
      setIsReasonOpen(false);
    }
  };

  return (
    <div className="space-y-5">
      {revision ? (
        <BapRevisionBanner
          revision={revision}
          isSaving={bap.isSaving}
          onCancel={bap.cancelRevision}
        />
      ) : (
        <MonthlyAuditProgressBanner
          truck={bap.truck}
          onNavigateToTireInspection={onNavigateToTireInspection}
          onNavigateToScheduling={onNavigateToScheduling}
        />
      )}
      {bap.resumableDraft && (
        <DraftResumeBanner
          draft={bap.resumableDraft}
          onResume={bap.resumeDraft}
        />
      )}
      <VehicleInspectionHeaderBanner
        inspectionDate={form.header.inspectionDate}
        isSubmitted={Boolean(submittedNumber)}
        onChangeInspectionDate={(inspectionDate) =>
          bap.updateHeader({ inspectionDate })
        }
        onPrint={handlePrint}
      />
      {submittedNumber && (
        <BapSubmittedBanner
          bapNumber={submittedNumber}
          onPrint={handlePrint}
          onNext={bap.handleResetForm}
        />
      )}

      <InspectionStepTabs
        activeTab={activeTab}
        gaps={bap.metrics.gaps}
        onSelectTab={bap.setActiveTab}
      />

      {activeTab === "HEADER" && (
        <InspectionHeaderCard
          header={form.header}
          onSelectTruck={bap.selectTruck}
          truckOptions={bap.truckOptions}
          onChangeHeader={bap.updateHeader}
          isUnitLocked={Boolean(revision)}
        />
      )}
      {activeTab === "TOOLS" && (
        <ToolsDocumentSection
          toolDocs={form.toolDocs}
          onUpdateStatus={bap.updateToolDocStatus}
          onUpdateExpiry={bap.updateToolDocExpiry}
          onUpdateNotes={bap.updateToolDocNotes}
        />
      )}
      {activeTab === "PHYSICAL" && (
        <PhysicalComponentsSection
          items={bap.physicalChecks}
          allItems={form.physicalChecks}
          currentSection={bap.physicalSection}
          searchQuery={bap.searchQuery}
          onChangeSection={bap.setPhysicalSection}
          onChangeSearch={bap.setSearchQuery}
          onUpdateStatus={bap.updatePhysicalCheckStatus}
          onUpdateNotes={bap.updatePhysicalCheckNotes}
          onSetAllGood={bap.setAllPhysicalChecksGood}
        />
      )}
      {activeTab === "BATTERY" && (
        <BatteryCheckSection
          battery={form.battery}
          onChangeBattery={bap.updateBattery}
        />
      )}
      {activeTab === "CONFIRMATION" && (
        <DriverPhotoConfirmation
          form={form}
          headMechanicName={headMechanicName}
          onPhotoCapture={bap.handleDriverPhotoCapture}
          onRemovePhoto={bap.removeDriverPhoto}
          onChangeOverallNotes={bap.setOverallNotes}
          metrics={bap.metrics}
          onSelectTab={bap.setActiveTab}
          isSubmitted={Boolean(submittedNumber)}
          isSaving={bap.isSaving}
          onSaveDraft={
            props.isApi && !revision
              ? () => void bap.handleSaveDraft()
              : undefined
          }
          onSubmit={
            revision
              ? () => setIsReasonOpen(true)
              : () => void bap.handleSubmitInspection()
          }
          onReset={bap.handleResetForm}
          submitLabel={revision ? "Simpan revisi" : undefined}
        />
      )}

      <InspectionStepNavigation
        activeTab={activeTab}
        onSelectTab={bap.setActiveTab}
      />

      {revision && (
        <ReasonModal
          isOpen={isReasonOpen}
          title={`Simpan revisi ${revision.inspectionNumber}?`}
          description={
            revision.status === "APPROVED"
              ? "BAP ini sudah disetujui. Setelah revisi, Kepala Mekanik perlu menyetujui ulang."
              : "Alasan akan tercatat di riwayat aktivitas BAP."
          }
          placeholder="Contoh: Salah input kondisi lampu rem"
          confirmLabel="Simpan revisi"
          confirmVariant="primary"
          isPending={bap.isSaving}
          onClose={() => setIsReasonOpen(false)}
          onConfirm={(reason) => void handleSaveRevision(reason)}
        />
      )}
    </div>
  );
}
