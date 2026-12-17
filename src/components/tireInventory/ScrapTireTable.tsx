// src/components/tireInventory/ScrapTireTable.tsx
import {
  Table,
  TableBody,
  TableEmptyRow,
  TableHead,
  TableHeader,
} from "@/components/common";
import type { SortDirection } from "@/types/components/common/commonTypes";
import type {
  ScrapSortKey,
  ScrapTireRow,
  TireRowActions,
} from "@/types/TireInventoryView";
import ScrapTireTableRow from "./ScrapTireTableRow";

interface ScrapTireTableProps {
  rows: ScrapTireRow[];
  today: string;
  canViewFinancials: boolean;
  actions: TireRowActions;
  getSortDirection: (key: ScrapSortKey) => SortDirection | null;
  onSort: (key: ScrapSortKey) => void;
}

/** Tabel Area Afkir: alasan, asal, dan status keputusan tiap ban */
export default function ScrapTireTable({
  rows,
  today,
  canViewFinancials,
  actions,
  getSortDirection,
  onSort,
}: ScrapTireTableProps) {
  const sortable = (key: ScrapSortKey) => ({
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
          <TableHead>Alasan afkir</TableHead>
          <TableHead {...sortable("markedDate")}>Diafkirkan</TableHead>
          <TableHead {...sortable("distance")}>Pemakaian</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="w-40" aria-label="Aksi" />
        </tr>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && (
          <TableEmptyRow colSpan={6} message="Tidak ada ban di bagian ini." />
        )}
        {rows.map((row) => (
          <ScrapTireTableRow
            key={row.record.tireId}
            row={row}
            today={today}
            canViewFinancials={canViewFinancials}
            actions={actions}
          />
        ))}
      </TableBody>
    </Table>
  );
}
