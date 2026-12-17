// src/components/tireInventory/TireInventoryTable.tsx
import {
  Table,
  TableBody,
  TableEmptyRow,
  TableHead,
  TableHeader,
} from "@/components/common";
import type { SortDirection } from "@/types/components/common/commonTypes";
import type { StockSortKey, TireRowActions } from "@/types/TireInventoryView";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";
import type { TireAsset } from "@/types/TireManagement/tires";
import TireInventoryTableRow from "./TireInventoryTableRow";

interface TireInventoryTableProps {
  tires: TireAsset[];
  recordById: Map<string, TireLifecycleRecord>;
  canViewFinancials: boolean;
  actions: TireRowActions;
  getSortDirection: (key: StockSortKey) => SortDirection | null;
  onSort: (key: StockSortKey) => void;
}

/** Tabel Stok Ban: satu baris satu ban, klik baris membuka riwayatnya */
export default function TireInventoryTable({
  tires,
  recordById,
  canViewFinancials,
  actions,
  getSortDirection,
  onSort,
}: TireInventoryTableProps) {
  const sortable = (key: StockSortKey) => ({
    sortable: true,
    sortDirection: getSortDirection(key),
    onSort: () => onSort(key),
  });

  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="px-5!" {...sortable("serial")}>
            Ban
          </TableHead>
          <TableHead {...sortable("cycle")}>Siklus</TableHead>
          <TableHead {...sortable("condition")}>Kondisi</TableHead>
          <TableHead>Status</TableHead>
          <TableHead {...sortable("entryDate")}>Masuk gudang</TableHead>
          {canViewFinancials && (
            <TableHead className="text-right" {...sortable("price")}>
              Harga beli
            </TableHead>
          )}
          <TableHead className="w-14" aria-label="Aksi" />
        </tr>
      </TableHeader>
      <TableBody>
        {tires.length === 0 && (
          <TableEmptyRow
            colSpan={canViewFinancials ? 7 : 6}
            message="Tidak ada ban di bagian ini."
          />
        )}
        {tires.map((tire) => (
          <TireInventoryTableRow
            key={tire.id}
            tire={tire}
            record={recordById.get(tire.id)}
            canViewFinancials={canViewFinancials}
            actions={actions}
          />
        ))}
      </TableBody>
    </Table>
  );
}
