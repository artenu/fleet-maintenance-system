// src/components/sparepart/StockTable.tsx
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
import { STOCK_STATUS, formatPacks, formatQty, formatRupiah } from "@/utils/sparepart";
import StatusBadge from "./StatusBadge";

interface StockTableProps {
  items: InventoryItemDto[];
  showPrices: boolean;
  onSelect: (item: InventoryItemDto) => void;
}

/** Tabel stok: habis & menipis di atas, klik baris untuk kartu stok */
export default function StockTable({ items, showPrices, onSelect }: StockTableProps) {
  const columns = showPrices ? 6 : 5;
  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="px-5!">Barang</TableHead>
          <TableHead>Kategori</TableHead>
          <TableHead>Stok</TableHead>
          <TableHead>Minimum</TableHead>
          {showPrices && <TableHead>Harga berlaku</TableHead>}
          <TableHead className="w-8" />
        </tr>
      </TableHeader>
      <TableBody>
        {items.length === 0 && (
          <TableEmptyRow colSpan={columns} message="Tidak ada barang yang cocok." />
        )}
        {items.map((item) => (
          <TableRow key={item.id} onClick={() => onSelect(item)} className="h-[68px]">
            <TableCell className="px-5!">
              <strong className="block text-[15px] font-extrabold text-slate-900">
                {item.name}
              </strong>
              <span className="text-xs text-slate-500">
                {item.itemCode}
                {item.partNumber ? ` · PN ${item.partNumber}` : ""}
                {item.storageLocation ? ` · Rak ${item.storageLocation}` : ""}
              </span>
            </TableCell>
            <TableCell className="text-sm text-slate-700">{item.category.name}</TableCell>
            <TableCell>
              <div className="flex flex-col items-start gap-1">
                <span className="text-[15px] font-extrabold text-slate-900">
                  {formatQty(item.stockQuantity, item.unit)}
                </span>
                <div className="flex items-center gap-2">
                  <StatusBadge style={STOCK_STATUS[item.stockStatus]} />
                  {item.packName && item.stockQuantity > 0 && (
                    <span className="text-xs text-slate-500">
                      {formatPacks(item.stockQuantity, item.unit, item.packName, item.packSize)}
                    </span>
                  )}
                </div>
              </div>
            </TableCell>
            <TableCell className="text-sm text-slate-700">
              {item.minimumStock > 0 ? formatQty(item.minimumStock, item.unit) : "Belum diatur"}
            </TableCell>
            {showPrices && (
              <TableCell className="text-sm text-slate-700">
                {formatRupiah(item.currentPrice?.netPrice)}
                {item.currentPrice && (
                  <span className="block text-xs text-slate-500">
                    per {formatQty(1, item.unit).replace(/^1 /, "")}
                  </span>
                )}
              </TableCell>
            )}
            <TableCell className="text-right text-slate-400">
              <ChevronRight size={18} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
