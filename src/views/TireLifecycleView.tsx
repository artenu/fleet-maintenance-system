// src/views/TireLifecycleView.tsx
import { useState, useEffect } from "react";
import { ScrollText, Disc, Warehouse, Flame, Banknote } from "lucide-react";
import { Container, PageHeader, Grid } from "@/components/layout";
import { StatCard } from "@/components/common";
import {
  TireLifecycleTable,
  TireLifecycleDetailModal,
  TireDisposalModal,
} from "@/components/tireLifecycle";
import { useTireLifecycleFilter } from "@/hooks/useTireLifecycle";
import { mockCurrentSurveyor } from "@/types/auth/auth";
import type {
  TireDisposalPayload,
  TireLifecycleRecord,
} from "@/types/TireLifecycleView";

export interface TireLifecycleViewProps {
  records: TireLifecycleRecord[];
  onDisposeTire: (payload: TireDisposalPayload) => void;
}

/**
 * Halaman Khusus Pelacakan Historical & Siklus Hidup Unit Ban (MOM 23-11-2026 #7):
 * Waktu pembelian, merk, tahun pembuatan, nopol pengguna, posisi & kondisi awal,
 * hingga status terakhir dan status akhir resmi (Afkir/Dimusnahkan atau Dijual).
 */
export default function TireLifecycleView({
  records,
  onDisposeTire,
}: TireLifecycleViewProps) {
  const {
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    brandFilter,
    setBrandFilter,
    brandOptions,
    filteredRecords,
    metrics,
  } = useTireLifecycleFilter(records);

  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [disposalTargetId, setDisposalTargetId] = useState<string | null>(null);

  const canViewFinancials =
    mockCurrentSurveyor.role === "ADMIN" ||
    mockCurrentSurveyor.role === "FINANCE";

  const selectedRecord =
    records.find((r) => r.tireId === selectedRecordId) || null;
  const disposalRecord =
    records.find((r) => r.tireId === disposalTargetId) || null;

  useEffect(() => {
    if (selectedRecordId && !selectedRecord) {
      setSelectedRecordId(null);
    }
    if (disposalTargetId && !disposalRecord) {
      setDisposalTargetId(null);
    }
  }, [selectedRecordId, selectedRecord, disposalTargetId, disposalRecord]);

  return (
    <Container className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* 1. Header Halaman */}
      <PageHeader
        icon={ScrollText}
        iconBgColor="bg-red-600 text-white shadow-red-500/20"
        title="Historical Lifecycle & Status Akhir Unit Ban"
        subtitle="Pelacakan lengkap setiap unit ban dari waktu pembelian, merk, tahun pembuatan, pemakaian awal hingga status akhir (dimusnahkan / dijual)"
        badge="MOM 23 Nov • Lifecycle"
        badgeColor="bg-red-100 text-red-700"
      />

      {/* 2. KPI Ringkasan Siklus Hidup Ban */}
      <Grid cols={1} smCols={2} lgCols={4} gap="md">
        <StatCard
          title="Total Unit Ban Terlacak"
          value={`${metrics.totalTires} Unit`}
          subValue={`${metrics.mountedCount} Terpasang Aktif`}
          subtitle="Lintas armada, gudang, & arsip akhir"
          icon={Disc}
          variant="default"
        />

        <StatCard
          title="Standby Gudang & Retread"
          value={`${metrics.warehouseCount} Unit`}
          subValue={`${metrics.pendingDisposalCount} Menunggu Final`}
          subtitle="Stok siap pakai & menunggu penetapan"
          icon={Warehouse}
          variant="info"
        />

        <StatCard
          title="Diafkirkan / Dimusnahkan"
          value={`${metrics.scrappedCount} Unit`}
          subValue="Status Akhir: Scrap"
          subtitle="Dimusnahkan karena cacat / ≥3x bocor"
          icon={Flame}
          variant="danger"
        />

        <StatCard
          title="Ban Dijual (Sold)"
          value={`${metrics.soldCount} Unit`}
          subValue="Status Akhir: Terjual"
          subtitle="Penjualan casing / limbah ban resmi"
          icon={Banknote}
          variant="purple"
        />
      </Grid>

      {/* 3. Tabel Paspor & Pelacakan Unit Ban */}
      <TireLifecycleTable
        records={filteredRecords}
        totalCount={metrics.totalTires}
        searchTerm={searchTerm}
        onSearchTermChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        brandFilter={brandFilter}
        onBrandFilterChange={setBrandFilter}
        brandOptions={brandOptions}
        canViewFinancials={canViewFinancials}
        onSelectRecord={(rec) => setSelectedRecordId(rec.tireId)}
        onOpenDisposalModal={(rec) => setDisposalTargetId(rec.tireId)}
      />

      {/* 4. Modal Detail Paspor & Timeline Lengkap Ban */}
      <TireLifecycleDetailModal
        isOpen={Boolean(selectedRecord)}
        onClose={() => setSelectedRecordId(null)}
        record={selectedRecord}
        canViewFinancials={canViewFinancials}
        onOpenDisposalModal={(rec) => setDisposalTargetId(rec.tireId)}
      />

      {/* 5. Modal Penetapan Status Akhir (Dimusnahkan / Dijual) */}
      <TireDisposalModal
        isOpen={Boolean(disposalRecord)}
        onClose={() => setDisposalTargetId(null)}
        record={disposalRecord}
        canViewFinancials={canViewFinancials}
        onConfirmDisposal={onDisposeTire}
      />
    </Container>
  );
}
