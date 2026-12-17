// src/components/truckCoupling/CouplingTable.tsx
import {
  Table,
  TableBody,
  TableEmptyRow,
  TableHead,
  TableHeader,
} from "@/components/common";
import type { SortDirection } from "@/types/components/common/commonTypes";
import type {
  CouplingRow,
  CouplingRowActions,
  CouplingSortKey,
} from "@/types/TruckCouplingView/TruckCouplingViewTypes";
import CouplingTableRow from "./CouplingTableRow";

interface CouplingTableProps {
  rows: CouplingRow[];
  actions: CouplingRowActions;
  isSaving: boolean;
  getSortDirection: (key: CouplingSortKey) => SortDirection | null;
  onSort: (key: CouplingSortKey) => void;
}

/** Tabel Perangkaian Sasis: satu baris satu truk, semua tampil tanpa halaman */
export default function CouplingTable({
  rows,
  actions,
  isSaving,
  getSortDirection,
  onSort,
}: CouplingTableProps) {
  const hasMenuColumn = Boolean(actions.onHook || actions.onUncouple);
  const sortable = (key: CouplingSortKey) => ({
    sortable: true,
    sortDirection: getSortDirection(key),
    onSort: () => onSort(key),
  });

  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="pl-5!" {...sortable("truck")}>
            Truk
          </TableHead>
          <TableHead {...sortable("driver")}>Sopir</TableHead>
          <TableHead {...sortable("chassis")}>Sasis</TableHead>
          <TableHead>Sumbu &amp; ban</TableHead>
          <TableHead {...sortable("tires")}>Ban terpasang</TableHead>
          <TableHead className="pr-5! text-right" {...sortable("odometer")}>
            Odometer
          </TableHead>
          {hasMenuColumn && <TableHead className="w-14" aria-label="Aksi" />}
        </tr>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && (
          <TableEmptyRow
            colSpan={hasMenuColumn ? 7 : 6}
            message="Tidak ada truk atau sasis di bagian ini."
          />
        )}
        {rows.map((row) => (
          <CouplingTableRow
            key={row.id}
            row={row}
            actions={actions}
            hasMenuColumn={hasMenuColumn}
            isSaving={isSaving}
          />
        ))}
      </TableBody>
    </Table>
  );
}
