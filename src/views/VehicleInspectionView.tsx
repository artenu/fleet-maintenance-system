// src/views/VehicleInspectionView.tsx
import { Container } from "@/components/layout";
import {
  BapSubmittedBanner,
  BatteryCheckSection,
  DriverPhotoConfirmation,
  InspectionHeaderCard,
  InspectionStepNavigation,
  InspectionStepTabs,
  MonthlyAuditProgressBanner,
  PhysicalComponentsSection,
  ToolsDocumentSection,
  VehicleInspectionHeaderBanner,
} from "@/components/vehicleInspection";
import { useVehicleInspection } from "@/hooks/inspection";
import type { VehicleInspectionViewProps } from "@/types/VehicleInspection";

export default function VehicleInspectionView({
  initialUnitCode = "TRK-001",
  truckList = [],
  onNavigateToTireInspection,
  onNavigateToScheduling,
  onSuccessSubmit,
}: VehicleInspectionViewProps) {
  const {
    activeTab,
    setActiveTab,
    physicalSection,
    setPhysicalSection,
    searchQuery,
    setSearchQuery,
    header,
    updateHeader,
    handleSelectTruckFromDatabase,
    truckOptions,
    toolDocs,
    updateToolDocStatus,
    updateToolDocExpiry,
    updateToolDocNotes,
    physicalChecks,
    allPhysicalChecks,
    updatePhysicalCheckStatus,
    updatePhysicalCheckNotes,
    setAllPhysicalChecksGood,
    battery,
    updateBattery,
    driverPhotoUrl,
    handleDriverPhotoCapture,
    removeDriverPhoto,
    overallNotes,
    setOverallNotes,
    metrics,
    isSubmitted,
    submittedRecord,
    handleSubmitInspection,
    handleResetForm,
  } = useVehicleInspection({
    initialUnitCode,
    onSaveRecord: (record) => {
      if (onSuccessSubmit) {
        onSuccessSubmit(
          record.header.unitCode,
          record.id,
          record.header.inspectionDate,
        );
      }
    },
  });

  const handlePrintBAP = () => {
    window.print();
  };

  const matchedTruck = truckList.find((t) => t.unitCode === header.unitCode);

  return (
    <Container className="space-y-5 pb-16 animate-in fade-in duration-200">
      <MonthlyAuditProgressBanner
        truck={matchedTruck}
        onNavigateToTireInspection={onNavigateToTireInspection}
        onNavigateToScheduling={onNavigateToScheduling}
      />

      <VehicleInspectionHeaderBanner
        inspectionDate={header.inspectionDate}
        isSubmitted={isSubmitted}
        onChangeInspectionDate={(inspectionDate) =>
          updateHeader({ inspectionDate })
        }
        onPrint={handlePrintBAP}
      />

      <InspectionStepTabs activeTab={activeTab} onSelectTab={setActiveTab} />

      <div className="space-y-5">
        {activeTab === "HEADER" && (
          <InspectionHeaderCard
            header={header}
            onSelectTruck={handleSelectTruckFromDatabase}
            truckOptions={truckOptions}
            onChangeHeader={updateHeader}
          />
        )}

        {activeTab === "TOOLS" && (
          <ToolsDocumentSection
            toolDocs={toolDocs}
            onUpdateStatus={updateToolDocStatus}
            onUpdateExpiry={updateToolDocExpiry}
            onUpdateNotes={updateToolDocNotes}
          />
        )}

        {activeTab === "PHYSICAL" && (
          <PhysicalComponentsSection
            items={physicalChecks}
            allItems={allPhysicalChecks}
            currentSection={physicalSection}
            searchQuery={searchQuery}
            onChangeSection={setPhysicalSection}
            onChangeSearch={setSearchQuery}
            onUpdateStatus={updatePhysicalCheckStatus}
            onUpdateNotes={updatePhysicalCheckNotes}
            onSetAllGood={setAllPhysicalChecksGood}
          />
        )}

        {activeTab === "BATTERY" && (
          <BatteryCheckSection
            battery={battery}
            onChangeBattery={updateBattery}
          />
        )}

        {activeTab === "CONFIRMATION" && (
          <DriverPhotoConfirmation
            header={header}
            driverPhotoUrl={driverPhotoUrl}
            onPhotoCapture={handleDriverPhotoCapture}
            onRemovePhoto={removeDriverPhoto}
            overallNotes={overallNotes}
            onChangeOverallNotes={setOverallNotes}
            metrics={metrics}
            isSubmitted={isSubmitted}
            onSubmit={handleSubmitInspection}
            onReset={handleResetForm}
          />
        )}

        <InspectionStepNavigation
          activeTab={activeTab}
          onSelectTab={setActiveTab}
        />
      </div>

      {isSubmitted && submittedRecord && (
        <BapSubmittedBanner
          recordId={submittedRecord.id}
          onPrint={handlePrintBAP}
        />
      )}
    </Container>
  );
}
