// src/components/vehicleInspection/BapFormPanel.tsx
import { useBapPrint, useVehicleInspection } from "@/hooks/inspection";
import type { VehicleInspectionViewProps } from "@/types/VehicleInspection";
import { formToBapDocument } from "@/utils/vehicleInspection";
import BatteryCheckSection from "./BatteryCheckSection";
import DriverPhotoConfirmation from "./DriverPhotoConfirmation";
import InspectionHeaderCard from "./InspectionHeaderCard";
import PhysicalComponentsSection from "./PhysicalComponentsSection";
import ToolsDocumentSection from "./ToolsDocumentSection";
import {
  BapSubmittedBanner,
  DraftResumeBanner,
  InspectionStepNavigation,
  InspectionStepTabs,
  MonthlyAuditProgressBanner,
  VehicleInspectionHeaderBanner,
} from "./overview";

/** Formulir BAP 5 langkah untuk satu unit */
export default function BapFormPanel({
  onNavigateToTireInspection,
  onNavigateToScheduling,
  ...props
}: VehicleInspectionViewProps) {
  const bap = useVehicleInspection(props);
  const { headMechanicName, signerName, printBap } = useBapPrint(
    props.isApi,
    props.notify,
  );
  const { form, activeTab, submittedNumber } = bap;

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

  return (
    <div className="space-y-5">
      <MonthlyAuditProgressBanner
        truck={bap.truck}
        onNavigateToTireInspection={onNavigateToTireInspection}
        onNavigateToScheduling={onNavigateToScheduling}
      />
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
            props.isApi ? () => void bap.handleSaveDraft() : undefined
          }
          onSubmit={() => void bap.handleSubmitInspection()}
          onReset={bap.handleResetForm}
        />
      )}

      <InspectionStepNavigation
        activeTab={activeTab}
        onSelectTab={bap.setActiveTab}
      />
    </div>
  );
}
