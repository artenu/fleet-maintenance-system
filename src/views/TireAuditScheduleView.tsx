// src/views/TireAuditScheduleView.tsx
import { useState } from "react";
import { useAuditSchedule } from "@/hooks/auditSchedule/useAuditSchedule";
import type { TireAuditScheduleViewProps } from "@/types/TireAuditScheduleView/TireAuditScheduleViewTypes";
import { Container, PageHeader, Grid } from "@/components/layout";
import { StatCard, Button } from "@/components/common";
import {
  TireAuditScheduleTable,
  RescheduleAuditModal,
  AuditComplianceHistorySection,
} from "@/components/auditSchedule";
import {
  CalendarClock,
  Clock,
  Truck,
  ShieldAlert,
  CalendarCheck2,
  ShieldCheck,
  History,
} from "lucide-react";

type AuditPageTab = "SCHEDULE" | "COMPLIANCE_HISTORY";

export default function TireAuditScheduleView({
  truckList,
  onRescheduleTruck,
  onNavigateTireInspection,
  onNavigateSurveyorInspection,
  initialTab = "SCHEDULE",
}: TireAuditScheduleViewProps) {
  const [activeTab, setActiveTab] = useState<AuditPageTab>(initialTab);

  const {
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    filteredTrucks,
    historyTruckFilter,
    setHistoryTruckFilter,
    filteredHistoryRecords,
    complianceSummaries,
    targetTruck,
    rescheduleReason,
    extendDays,
    setExtendDays,
    setRescheduleReason,
    handleOpenReschedule,
    handleCloseReschedule,
    handleConfirmReschedule,
    metrics,
  } = useAuditSchedule({ truckList, onRescheduleTruck });

  return (
    <Container className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* 1. Header Halaman */}
      <PageHeader
        icon={CalendarClock}
        iconBgColor="bg-rose-600 text-white shadow-rose-500/20"
        title="Jadwal Audit Bulanan Terpadu (Ban & Form Surveyor)"
        subtitle="SOP PT ALN: Audit bulanan lengkap mencakup Inspeksi Ban (Digital Twin) dan Form Surveyor (BAP), disertai histori kepatuhan tiap unit truk"
        badge="Audit Gabungan 2-in-1"
        badgeColor="bg-rose-100 text-rose-700"
      />

      {/* 2. Kartu KPI Kepatuhan Jadwal Audit */}
      <Grid cols={1} mdCols={2} lgCols={5} gap="md">
        <StatCard
          title="Total Unit Armada"
          value={`${metrics.totalTrucks} Unit`}
          subValue="Wajib Audit"
          subtitle="Ban + Form Surveyor per 30 hr"
          icon={Truck}
          variant="default"
        />
        <StatCard
          title="Lengkap Bulan Ini"
          value={`${metrics.completedThisMonthCount} / ${metrics.totalTrucks}`}
          subValue="Ban & Form BAP"
          subtitle="Kedua inspeksi telah selesai"
          icon={CalendarCheck2}
          variant="success"
        />
        <StatCard
          title="Status Overdue (Kritis)"
          value={`${metrics.overdueCount} Unit`}
          subValue="Lewat Jatuh Tempo"
          subtitle="Perlu audit / dispensasi segera"
          icon={ShieldAlert}
          variant="danger"
        />
        <StatCard
          title="Dalam Dispensasi"
          value={`${metrics.rescheduledCount} Unit`}
          subValue="Rescheduled"
          subtitle="Izin muatan kontainer aktif"
          icon={Clock}
          variant="info"
        />
        <StatCard
          title="Unit Terkontrol"
          value={`${metrics.wellControlledCount} Unit`}
          subValue="Skor ≥ 50% Patuh"
          subtitle="Cukup & sangat terkontrol"
          icon={ShieldCheck}
          variant="purple"
        />
      </Grid>

      {/* 3. Tab Switcher: Jadwal Aktif vs Historical & Skor Kontrol */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant={activeTab === "SCHEDULE" ? "primary" : "outline"}
          icon={CalendarClock}
          onClick={() => setActiveTab("SCHEDULE")}>
          Jadwal &amp; Progres Audit Bulan Ini ({metrics.totalTrucks})
        </Button>

        <Button
          size="sm"
          variant={activeTab === "COMPLIANCE_HISTORY" ? "primary" : "outline"}
          icon={History}
          onClick={() => setActiveTab("COMPLIANCE_HISTORY")}>
          Historical Bulanan &amp; Unit Terkontrol ({metrics.completedThisMonthCount} Selesai Bln Ini)
        </Button>
      </div>

      {/* 4. Konten Berdasarkan Tab Aktif */}
      {activeTab === "SCHEDULE" ? (
        <TireAuditScheduleTable
          filteredTrucks={filteredTrucks}
          searchTerm={searchTerm}
          onSearchTermChange={setSearchTerm}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onOpenReschedule={handleOpenReschedule}
          onNavigateTireInspection={onNavigateTireInspection}
          onNavigateSurveyorInspection={onNavigateSurveyorInspection}
        />
      ) : (
        <AuditComplianceHistorySection
          truckList={truckList}
          complianceSummaries={complianceSummaries}
          historyRecords={filteredHistoryRecords}
          historyTruckFilter={historyTruckFilter}
          onChangeHistoryTruckFilter={setHistoryTruckFilter}
          onNavigateTireInspection={onNavigateTireInspection}
          onNavigateSurveyorInspection={onNavigateSurveyorInspection}
        />
      )}

      {/* 5. Modal Formulir Persetujuan Reschedule */}
      <RescheduleAuditModal
        targetTruck={targetTruck}
        extendDays={extendDays}
        onExtendDaysChange={setExtendDays}
        rescheduleReason={rescheduleReason}
        onRescheduleReasonChange={setRescheduleReason}
        onClose={handleCloseReschedule}
        onConfirm={handleConfirmReschedule}
      />
    </Container>
  );
}
