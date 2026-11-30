// src/views/FleetHealthDashboardView.tsx
import { useFleetHealthDashboard } from "@/hooks/useFleetHealthDashboard";
import type { FleetHealthDashboardViewProps } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";

// 🧱 Komponen Reusable Design System Kita
import { Container, PageHeader, Grid } from "@/components/layout";
import { Button, StatCard } from "@/components/common";
import { FleetHealthTable } from "@/components/dashboard";

import {
  LayoutDashboard,
  CheckCircle2,
  AlertOctagon,
  Truck,
  Link2,
  Warehouse,
  CalendarClock,
} from "lucide-react";

export default function FleetHealthDashboardView({
  truckList,
  chassisList,
  warehouseTires,
  onSelectTruck,
  onNavigateCoupling,
  onNavigateUpdateTires,
  onNavigateScheduling,
  onNavigateInventory,
}: FleetHealthDashboardViewProps) {
  const {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    filteredAnalysis,
    stats,
  } = useFleetHealthDashboard({ truckList, chassisList });

  const {
    totalTrucks,
    fitCount,
    groundedCount,
    overdueAuditsCount,
    totalChassis,
    attachedChassisCount,
    standbyChassisCount,
  } = stats;

  const standbyWarehouseCount = warehouseTires.filter(
    (w) => w.currentPosition === "GUDANG" && w.retreadStatus !== "AFKIR",
  ).length;
  const afkirWarehouseCount = warehouseTires.filter(
    (w) => w.currentPosition === "AFKIR" || w.retreadStatus === "AFKIR",
  ).length;

  return (
    <Container className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* ================= 1. PAGE HEADER ================= */}
      <PageHeader
        icon={LayoutDashboard}
        iconBgColor="bg-purple-600 shadow-purple-500/20"
        title="Executive Fleet Health Dashboard"
        subtitle="Monitoring kelaikan jalan armada (Fit to Dispatch), status rangkaian sasis, dan deteksi dini ban kritis"
        badge="Ringkasan Eksekutif Pool"
        badgeColor="bg-purple-100 text-purple-700"
        actions={
          <div className="flex items-center gap-2">
            {onNavigateScheduling && (
              <Button
                variant="outline"
                size="md"
                icon={CalendarClock}
                onClick={onNavigateScheduling}
                className="border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100">
                Jadwal Audit ({overdueAuditsCount} Overdue)
              </Button>
            )}
            {onNavigateInventory && (
              <Button
                variant="outline"
                size="md"
                icon={Warehouse}
                onClick={onNavigateInventory}
                className="border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100">
                Inventory ({standbyWarehouseCount} Siap)
              </Button>
            )}
            <Button
              variant="outline"
              size="md"
              icon={Link2}
              onClick={onNavigateCoupling}
              className="border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100">
              Kelola Drop &amp; Hook Sasis
            </Button>
          </div>
        }
      />

      {/* ================= 2. KPI METRICS CARDS (GRID) ================= */}
      <Grid cols={1} smCols={2} mdCols={3} gap="md" className="xl:grid-cols-5">
        {/* Total Armada */}
        <StatCard
          title="Total Armada"
          value={totalTrucks}
          subValue="Kepala Truk"
          subtitle="Terdaftar di sistem FMS"
          icon={Truck}
          variant="default"
        />

        {/* Fit to Dispatch */}
        <StatCard
          title="Fit To Dispatch"
          value={fitCount}
          subValue="Unit Siap Jalan"
          subtitle={`${Math.round((fitCount / (totalTrucks || 1)) * 100)}% Kelaikan Armada`}
          icon={CheckCircle2}
          variant="success"
        />

        {/* Grounded */}
        <StatCard
          title="Grounded (Bengkel)"
          value={groundedCount}
          subValue="Wajib Servis"
          subtitle={
            groundedCount > 0 ? (
              <span className="text-rose-700 font-bold">
                ⚠️ Ada ban kritis / bahaya
              </span>
            ) : (
              "Semua unit aman"
            )
          }
          icon={AlertOctagon}
          variant="danger"
        />

        {/* Sasis Standby di Pool */}
        <StatCard
          title="Sasis di Pool"
          value={standbyChassisCount}
          subValue={`/ ${totalChassis} Standby`}
          subtitle={`${attachedChassisCount} Sasis Tergandeng di Jalan`}
          icon={Link2}
          variant="info"
        />

        {/* Stok Ban Gudang */}
        <StatCard
          title="Stok Ban Gudang"
          value={standbyWarehouseCount}
          subValue="Siap Pakai"
          subtitle={
            overdueAuditsCount > 0 ? (
              <span className="text-rose-600 font-bold">
                ⚠️ {overdueAuditsCount} Overdue • {afkirWarehouseCount} Afkir
              </span>
            ) : (
              `Audit aman • ${afkirWarehouseCount} Afkir`
            )
          }
          icon={Warehouse}
          variant="default"
        />
      </Grid>

      {/* ================= 3. TABEL HEALTH STATUS ARMADA ================= */}
      <FleetHealthTable
        filteredAnalysis={filteredAnalysis}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        stats={stats}
        onSelectTruck={onSelectTruck}
        onNavigateCoupling={onNavigateCoupling}
        onNavigateUpdateTires={onNavigateUpdateTires}
        onNavigateScheduling={onNavigateScheduling}
      />
    </Container>
  );
}
