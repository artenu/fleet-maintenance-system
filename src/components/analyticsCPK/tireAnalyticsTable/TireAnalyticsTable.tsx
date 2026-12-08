// src/components/analyticsCPK/tireAnalyticsTable/TireAnalyticsTable.tsx
import {
  Card,
  Table,
  TablePagination,
  TableToolbar,
} from "@/components/common";
import { BRAND_ANALYTICS_SORT_COMPARATORS } from "@/constants/analyticsCPK";
import { usePermissions } from "@/hooks/auth";
import { useClientTable } from "@/hooks/common";
import type {
  BrandAnalyticsItem,
  BrandAnalyticsSortKey,
  TireAnalyticsTableProps,
} from "@/types/TireAnalyticsView";
import TireAnalyticsFilters from "./TireAnalyticsFilters";
import TireAnalyticsInsightBanner from "./TireAnalyticsInsightBanner";
import TireAnalyticsTableBody from "./TireAnalyticsTableBody";
import TireAnalyticsTableHeader from "./TireAnalyticsTableHeader";

/**
 * Komponen Tabel Analitik Performa Merk & CPK (Cost Per Kilometer)
 * Mengevaluasi kinerja durabilitas jarak tempuh terhadap biaya pengadaan ban.
 */
export default function TireAnalyticsTable({
  analyticsList,
  searchTerm,
  onSearchTermChange,
  tierFilter,
  onTierFilterChange,
  sortBy,
  onSortByChange,
}: TireAnalyticsTableProps) {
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
  } = useClientTable<BrandAnalyticsItem, BrandAnalyticsSortKey>({
    data: analyticsList,
    initialLimit: 10,
    sortComparators: BRAND_ANALYTICS_SORT_COMPARATORS,
  });

  return (
    <Card className="space-y-4">
      <TableToolbar
        title="Peringkat Efisiensi Merk & Tipe Ban"
        description="Evaluasi kinerja jarak tempuh terhadap biaya investasi per unit ban"
        searchValue={searchTerm}
        onSearchChange={onSearchTermChange}
        searchPlaceholder="Cari merk ban..."
        filters={
          <TireAnalyticsFilters
            tierFilter={tierFilter}
            onTierFilterChange={onTierFilterChange}
            sortBy={sortBy}
            onSortByChange={onSortByChange}
          />
        }
      />

      <Table>
        <TireAnalyticsTableHeader
          canViewFinancials={canViewFinancials}
          getSortDirection={getSortDirection}
          onSort={toggleSort}
        />
        <TireAnalyticsTableBody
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
        itemLabel="merk"
      />

      <TireAnalyticsInsightBanner canViewFinancials={canViewFinancials} />
    </Card>
  );
}
