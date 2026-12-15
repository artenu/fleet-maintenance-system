// src/components/purchasing/PriceListTable.tsx
import { ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableEmptyRow,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/common";
import type { InventoryItemDto } from "@/types/apiDtos";
import { formatDayMonthYear } from "@/utils/dateLabels";
import { UNIT_LABELS, formatRupiah } from "@/utils/sparepart";

interface PriceListTableProps {
  items: InventoryItemDto[];
  onSelect: (item: InventoryItemDto) => void;
}

/** Harga berlaku per barang; klik untuk riwayat & tambah harga baru */
export default function PriceListTable({ items, onSelect }: PriceListTableProps) {
  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="px-5!">Barang</TableHead>
          <TableHead>Supplier</TableHead>
          <TableHead>Harga list</TableHead>
          <TableHead>Harga bersih</TableHead>
          <TableHead>Berlaku sejak</TableHead>
          <TableHead>Sumber</TableHead>
          <TableHead className="w-8" />
        </tr>
      </TableHeader>
      <TableBody>
        {items.length === 0 && <TableEmptyRow colSpan={7} message="Tidak ada barang yang cocok." />}
        {items.map((item) => {
          const price = item.currentPrice;
          return (
            <TableRow key={item.id} onClick={() => onSelect(item)} className="h-[60px]">
              <TableCell className="px-5!">
                <strong className="block text-sm font-bold text-slate-900">{item.name}</strong>
                <span className="text-xs text-slate-500">
                  {item.partNumber ?? item.itemCode} · per {UNIT_LABELS[item.unit]}
                </span>
              </TableCell>
              <TableCell className="text-sm text-slate-700">{price?.supplier?.name ?? "-"}</TableCell>
              <TableCell className="text-sm text-slate-700">{price ? formatRupiah(price.listPrice) : "-"}</TableCell>
              <TableCell className="text-sm font-bold text-slate-900">
                {price ? formatRupiah(price.netPrice) : <span className="font-normal text-slate-500">Belum ada harga</span>}
              </TableCell>
              <TableCell className="text-sm text-slate-700">{price ? formatDayMonthYear(price.validFrom) : "-"}</TableCell>
              <TableCell className="text-xs text-slate-500">{price?.sourceNote ?? "-"}</TableCell>
              <TableCell className="text-right text-slate-400">
                <ChevronRight size={18} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
