// src/components/sparepart/SuggestionTable.tsx
import {
  Table,
  TableBody,
  TableCell,
  TableEmptyRow,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/common";
import { Checkbox } from "@/components/forms";
import type { PurchaseSuggestionDto } from "@/types/apiDtos";
import { formatPacks, formatQty } from "@/utils/sparepart";

interface SuggestionTableProps {
  rows: PurchaseSuggestionDto[];
  selected: Set<string>;
  onToggle: (itemId: string) => void;
}

function NeedCell({ row }: { row: PurchaseSuggestionDto }) {
  const unit = row.item.unit;
  const parts = [
    row.minimumStock > row.stockQuantity
      ? `Kurang ${formatQty(row.minimumStock - row.stockQuantity, unit)} dari minimum`
      : null,
    row.serviceNeed > 0
      ? `${row.dueJobCount} servis jatuh tempo (${formatQty(row.serviceNeed, unit)})`
      : null,
    row.onOrder > 0 ? `Sudah dipesan ${formatQty(row.onOrder, unit)}` : null,
  ].filter(Boolean);
  return <span className="text-[13px] text-slate-600">{parts.join(" · ")}</span>;
}

/** Perlu dibeli: (minimum − stok) + servis 30 hari − sudah dipesan, dibulatkan ke kemasan */
export default function SuggestionTable({ rows, selected, onToggle }: SuggestionTableProps) {
  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="w-10 px-5!" />
          <TableHead>Barang</TableHead>
          <TableHead>Stok / minimum</TableHead>
          <TableHead>Kenapa perlu dibeli</TableHead>
          <TableHead>Usulan beli</TableHead>
        </tr>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && (
          <TableEmptyRow colSpan={5} message="Tidak ada yang perlu dibeli." description="Stok di atas minimum dan cukup untuk servis 30 hari ke depan." />
        )}
        {rows.map((row) => (
          <TableRow key={row.item.id} onClick={() => onToggle(row.item.id)} className="h-[64px]">
            <TableCell className="px-5!">
              <Checkbox checked={selected.has(row.item.id)} onChange={() => onToggle(row.item.id)} aria-label={`Pilih ${row.item.name}`} />
            </TableCell>
            <TableCell>
              <strong className="block text-[15px] font-extrabold text-slate-900">{row.item.name}</strong>
              <span className="text-xs text-slate-500">
                {row.categoryName}
                {row.lastSupplier ? ` · terakhir dari ${row.lastSupplier.name}` : ""}
              </span>
            </TableCell>
            <TableCell className="text-sm text-slate-700">
              <span className={row.stockQuantity === 0 ? "font-extrabold text-red-700" : "font-bold text-slate-900"}>
                {formatQty(row.stockQuantity, row.item.unit)}
              </span>{" "}
              / {formatQty(row.minimumStock, row.item.unit)}
            </TableCell>
            <TableCell>
              <NeedCell row={row} />
            </TableCell>
            <TableCell>
              <strong className="block text-[15px] font-extrabold text-slate-900">
                {formatPacks(row.suggestedQuantity, row.item.unit, row.item.packName, row.item.packSize)}
              </strong>
              {row.item.packName && (
                <span className="text-xs text-slate-500">{formatQty(row.suggestedQuantity, row.item.unit)}</span>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
