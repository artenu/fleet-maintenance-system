// src/components/vehicleInspection/BapFormPanel.tsx
import { useDivisionHeadsQuery } from "@/hooks/queries";
import { useVehicleInspection } from "@/hooks/inspection";
import type { VehicleInspectionViewProps } from "@/types/VehicleInspection";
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

const printBap = () => window.print();

/** Formulir BAP 5 langkah untuk satu unit */
export default function BapFormPanel({
  onNavigateToTireInspection,
  onNavigateToScheduling,
  ...props
}: VehicleInspectionViewProps) {
  const bap = useVehicleInspection(props);
  const heads = useDivisionHeadsQuery(props.isApi);
  const headMechanicName = (heads.data ?? [])
    .filter((head) => head.role === "HEAD_MECHANIC")
    .map((head) => head.name)
    .join(", ");
  const { form, activeTab, submittedNumber } = bap;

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
        onPrint={printBap}
      />
      {submittedNumber && (
        <BapSubmittedBanner
          bapNumber={submittedNumber}
          onPrint={printBap}
          onNext={bap.handleResetForm}
        />
      )}

      <InspectionStepTabs activeTab={activeTab} onSelectTab={bap.setActiveTab} />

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
