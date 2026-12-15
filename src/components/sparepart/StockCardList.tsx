// src/components/sparepart/StockCardList.tsx
import { useState } from "react";
import { DataStatus, SimplePager } from "@/components/common";
import { STOCK_CARD_PAGE_SIZE, useStockCardQuery } from "@/hooks/queries";
import type { InventoryItemDto, StockMovementDto } from "@/types/apiDtos";
import { formatDayMonthYear } from "@/utils/dateLabels";
import { MOVEMENT_TYPE, formatQty, formatRupiah } from "@/utils/sparepart";
import StatusBadge from "./StatusBadge";

function describeMovement(movement: StockMovementDto): string {
  if (movement.servicePlan) {
    return `${movement.servicePlan.name} · ${movement.unitCode ?? ""}`;
  }
  if (movement.unitCode) {
    return `Untuk ${movement.unitCode}${movement.plateNumber ? ` (${movement.plateNumber})` : ""}`;
  }
  if (movement.supplier) {
    return `Dari ${movement.supplier.name}${movement.documentNumber ? ` · DO ${movement.documentNumber}` : ""}`;
  }
  return movement.notes ?? "";
}

/** Kartu stok: semua transaksi barang ini dan sisa stok setelahnya */
export default function StockCardList({
  item,
  showPrices,
}: {
  item: InventoryItemDto;
  showPrices: boolean;
}) {
  const [page, setPage] = useState(1);
  const query = useStockCardQuery(item.id, page);
  const rows = query.data?.items ?? [];

  return (
    <div className="space-y-3">
      <DataStatus isLoading={query.isLoading} error={query.error} onRetry={() => void query.refetch()} />
      {query.data && rows.length === 0 && (
        <p className="py-6 text-center text-sm text-slate-500">Belum ada transaksi.</p>
      )}
      <ul className="divide-y divide-slate-100">
        {rows.map((movement) => (
          <li key={movement.id} className="flex items-start justify-between gap-4 py-3">
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex items-center gap-2">
                <StatusBadge style={MOVEMENT_TYPE[movement.type]} />
                <span className="text-xs text-slate-500">
                  {formatDayMonthYear(movement.date)} · {movement.actorName ?? "-"}
                </span>
                {movement.isReversed && (
                  <span className="text-xs font-bold text-amber-700">Sudah dibatalkan</span>
                )}
              </div>
              <span className="truncate text-sm text-slate-800">{describeMovement(movement)}</span>
            </div>
            <div className="flex shrink-0 flex-col items-end">
              <span
                className={`text-[15px] font-extrabold ${
                  movement.quantity < 0 ? "text-slate-900" : "text-emerald-700"
                }`}>
                {movement.quantity > 0 ? "+" : ""}
                {formatQty(movement.quantity, item.unit)}
              </span>
              <span className="text-xs text-slate-500">
                Sisa {formatQty(movement.balanceAfter, item.unit)}
              </span>
              {showPrices && movement.totalCost && (
                <span className="text-xs text-slate-500">{formatRupiah(movement.totalCost)}</span>
              )}
            </div>
          </li>
        ))}
      </ul>
      {query.data && query.data.meta.total > STOCK_CARD_PAGE_SIZE && (
        <SimplePager
          page={page}
          pageSize={STOCK_CARD_PAGE_SIZE}
          total={query.data.meta.total}
          itemLabel="transaksi"
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
