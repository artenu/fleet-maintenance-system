// src/components/dashboard/FleetHealthTable.tsx
import {
  Card,
  Table,
  TablePagination,
  TableToolbar,
} from "@/components/common";
import { usePermissions } from "@/hooks/auth";
import { useClientTable } from "@/hooks/common";
import type {
  FleetAnalysisItem,
  FleetHealthTableProps,
  FleetSortKey,
} from "@/types/FleetHealthDashboardView";
import FleetHealthStatusFilters from "./FleetHealthStatusFilter";
import FleetHealthTableBody from "./FleetHealthTableBody";

import FleetHealthTableHeader from "./FleetHealthTableHeader";
import { FLEET_SORT_COMPARATORS } from "@/constants/dashboard/fleetHealthTableConstants";
/**
 * Komponen Tabel Monitoring Kelaikan Armada (Fleet Health Table)
 * Menampilkan status kelaikan jalan truk, gandengan sasis, kondisi ban, serta jadwal audit bulanan.
 */
export default function FleetHealthTable({
  filteredAnalysis,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchQueryChange,
  stats,
  onSelectTruck,
  onNavigateCoupling,
  onNavigateScheduling,
}: FleetHealthTableProps) {
  const { canCoupleChassis } = usePermissions();

  const {
    paginatedData,
    getSortDirection,
    toggleSort,
    page,
    limit,
    total,
    totalPages,
    setPage,
    setLimit,
  } = useClientTable<FleetAnalysisItem, FleetSortKey>({
    data: filteredAnalysis,
    initialLimit: 10,
    sortComparators: FLEET_SORT_COMPARATORS,
  });

  return (
    <Card className="space-y-4">
      <TableToolbar
        searchValue={searchQuery}
        onSearchChange={onSearchQueryChange}
        searchPlaceholder="Cari Plat, Unit, Sasis..."
        filters={
          <FleetHealthStatusFilters
            statusFilter={statusFilter}
            onStatusFilterChange={onStatusFilterChange}
            stats={stats}
          />
        }
      />

      <div className="text-[11px] text-slate-400 font-medium flex items-center justify-end gap-1 md:hidden">
        <span>👉 Geser tabel ke kanan untuk melihat rincian lengkap</span>
      </div>

      <Table className="min-w-[880px]">
        <FleetHealthTableHeader
          getSortDirection={getSortDirection}
          onSort={toggleSort}
        />
        <FleetHealthTableBody
          rows={paginatedData}
          canCoupleChassis={canCoupleChassis}
          onSelectTruck={onSelectTruck}
          onNavigateCoupling={onNavigateCoupling}
          onNavigateScheduling={onNavigateScheduling}
        />
      </Table>

      <TablePagination
        page={page}
        limit={limit}
        total={total}
        totalPages={totalPages}
        onPageChange={setPage}
        onLimitChange={setLimit}
        itemLabel="armada"
      />
    </Card>
  );
}
