// src/components/tireInventory/TireInventoryTable.tsx
import { Lock } from "lucide-react";
import {
  Card,
  Table,
  TablePagination,
  TableToolbar,
} from "@/components/common";
import { INVENTORY_SORT_COMPARATORS } from "@/constants/inventory/tireInventory";
import { usePermissions } from "@/hooks/auth";
import { useClientTable } from "@/hooks/common";
import type {
  InventorySortKey,
  TireInventoryTableProps,
} from "@/types/TireInventoryView";
import type { TireAsset } from "@/types/TireManagement/tires";
import TireInventoryFilters from "./TireInventoryFilters";
import TireInventoryTableBody from "./TireInventoryTableBody";
import TireInventoryTableHeader from "./TireInventoryTableHeader";

/**
 * Komponen Tabel Master Stok & Gudang Ban Pool
 * Terintegrasi dengan penerimaan selesai vulkanisir, paspor timeline lifecycle, dan status akhir Afkir.
 */
export default function TireInventoryTable({
  filteredTires,
  totalWarehouseTires,
  searchTerm,
  onSearchTermChange,
  retreadFilter,
  onRetreadFilterChange,
  selectedBrand,
  onSelectedBrandChange,
  brandList,
  canViewFinancials,
  lifecycleRecords = [],
  onSelectLifecycle,
  onOpenDisposal,
  onReturnFromRetread,
  onRequestSale,
}: TireInventoryTableProps) {
  const { canCompleteRetread, canDisposeTire } = usePermissions();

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
  } = useClientTable<TireAsset, InventorySortKey>({
    data: filteredTires,
    initialLimit: 10,
    sortComparators: INVENTORY_SORT_COMPARATORS,
  });

  return (
    <Card className="space-y-4">
      <TableToolbar
        title="Pencatatan Stok, Vulkanisir, & Area Afkir Gudang Pool"
        description={`Menampilkan ${filteredTires.length} unit tercatat (${totalWarehouseTires} ban siap pasang di rak gudang)`}
        searchValue={searchTerm}
        onSearchChange={onSearchTermChange}
        searchPlaceholder="Cari serial, merk, ukuran..."
        filters={
          <TireInventoryFilters
            retreadFilter={retreadFilter}
            onRetreadFilterChange={onRetreadFilterChange}
            selectedBrand={selectedBrand}
            onSelectedBrandChange={onSelectedBrandChange}
            brandList={brandList}
          />
        }
      />

      <Table>
        <TireInventoryTableHeader
          canViewFinancials={canViewFinancials}
          getSortDirection={getSortDirection}
          onSort={toggleSort}
        />
        <TireInventoryTableBody
          rows={paginatedData}
          canViewFinancials={canViewFinancials}
          canCompleteRetread={canCompleteRetread}
          canDisposeTire={canDisposeTire}
          lifecycleRecords={lifecycleRecords}
          onSelectLifecycle={onSelectLifecycle}
          onOpenDisposal={onOpenDisposal}
          onReturnFromRetread={onReturnFromRetread}
          onRequestSale={onRequestSale}
        />
      </Table>

      <TablePagination
        page={page}
        limit={limit}
        total={total}
        totalPages={totalPages}
        onPageChange={setPage}
        onLimitChange={setLimit}
        itemLabel="ban"
      />

      {!canViewFinancials && (
        <div className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-600">
          <Lock size={14} className="text-slate-400 shrink-0" />
          <p className="text-[11px]">
            <strong>Perlindungan Data Finansial (RBAC):</strong> Kolom harga
            beli dan biaya jasa disembunyikan untuk role selain Admin/Finance
            sesuai SOP PT ALN.
          </p>
        </div>
      )}
    </Card>
  );
}
