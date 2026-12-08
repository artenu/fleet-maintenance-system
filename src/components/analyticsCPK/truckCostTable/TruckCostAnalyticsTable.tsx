// src/components/analyticsCPK/truckCostTable/TruckCostAnalyticsTable.tsx
import { ArrowUpDown, Truck } from "lucide-react";
import {
  Card,
  Table,
  TablePagination,
  TableToolbar,
} from "@/components/common";
import { Select } from "@/components/forms";
import {
  TRUCK_COST_SORT_COMPARATORS,
  TRUCK_SORT_OPTIONS,
} from "@/constants/analyticsCPK";
import { usePermissions } from "@/hooks/auth";
import { useClientTable } from "@/hooks/common";
import type {
  TruckCostAnalyticsItem,
  TruckCostAnalyticsTableProps,
  TruckCostSortBy,
  TruckCostSortKey,
} from "@/types/TireAnalyticsView";
import TruckCostSpotlightCards from "./TruckCostSpotlightCards";
import TruckCostTableBody from "./TruckCostTableBody";
import TruckCostTableHeader from "./TruckCostTableHeader";

/**
 * Tabel perbandingan biaya ban & jam terbang operasional antar unit truk
 */
export default function TruckCostAnalyticsTable({
  truckRankings,
  highestCostTruck,
  longestServiceLifeTruck,
  searchTerm,
  onSearchTermChange,
  sortBy,
  onSortByChange,
}: TruckCostAnalyticsTableProps) {
  const { canViewFinancials } = usePermissions();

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
  } = useClientTable<TruckCostAnalyticsItem, TruckCostSortKey>({
    data: truckRankings,
    initialLimit: 10,
    sortComparators: TRUCK_COST_SORT_COMPARATORS,
  });

  return (
    <div className="space-y-6">
      <TruckCostSpotlightCards
        highestCostTruck={highestCostTruck}
        longestServiceLifeTruck={longestServiceLifeTruck}
        canViewFinancials={canViewFinancials}
      />

      <Card className="space-y-4">
        <TableToolbar
          title={
            <span className="inline-flex items-center gap-1.5">
              <Truck size={16} className="text-slate-600" />
              <span>Peringkat Efisiensi Biaya &amp; Masa Pakai Antar Truk</span>
            </span>
          }
          description="Perbandingan total investasi ban aktif dan jarak tempuh operasional per unit armada"
          searchValue={searchTerm}
          onSearchChange={onSearchTermChange}
          searchPlaceholder="Cari unit / supir / nopol..."
          filters={
            <div className="w-64">
              <Select
                icon={ArrowUpDown}
                value={sortBy}
                onChange={(e) =>
                  onSortByChange(e.target.value as TruckCostSortBy)
                }
                options={TRUCK_SORT_OPTIONS}
              />
            </div>
          }
        />

        <Table>
          <TruckCostTableHeader
            canViewFinancials={canViewFinancials}
            getSortDirection={getSortDirection}
            onSort={toggleSort}
          />
          <TruckCostTableBody
            rows={paginatedData}
            canViewFinancials={canViewFinancials}
          />
        </Table>

        <TablePagination
          page={page}
          limit={limit}
          total={total}
          totalPages={totalPages}
          onPageChange={setPage}
          onLimitChange={setLimit}
          itemLabel="truk"
        />
      </Card>
    </div>
  );
}
