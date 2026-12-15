// src/components/workOrder/WorkOrderPartsList.tsx
import type { WorkOrderDto } from "@/types/apiDtos";
import { formatQty, formatRupiah } from "@/utils/sparepart";
import { getShortItems } from "@/utils/workOrder";

interface WorkOrderPartsListProps {
  order: WorkOrderDto;
  showCosts: boolean;
}

/** Sparepart di SPK, dengan peringatan stok kurang selama SPK terbuka */
export default function WorkOrderPartsList({
  order,
  showCosts,
}: WorkOrderPartsListProps) {
  if (order.items.length === 0) {
    return <p className="text-sm text-slate-600">Tidak memakai sparepart.</p>;
  }
  const shortIds = new Set(getShortItems(order).map((line) => line.id));
  return (
    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
      {order.items.map((line) => (
        <li
          key={line.id}
          className="flex items-start justify-between gap-4 px-4 py-2.5 text-sm">
          <span>
            <strong className="block text-slate-900">{line.item.name}</strong>
            {line.servicePlan && (
              <span className="block text-xs text-slate-500">
                Servis berkala: {line.servicePlan.name}
              </span>
            )}
            {shortIds.has(line.id) && (
              <span className="block text-xs font-semibold text-amber-700">
                Stok kurang, tersisa{" "}
                {formatQty(line.stockQuantity, line.item.unit)}
              </span>
            )}
            {line.isReversed && (
              <span className="block text-xs text-slate-500">
                Pengeluaran barang ini dibatalkan
              </span>
            )}
          </span>
          <span className="shrink-0 text-right">
            <span className="block font-semibold text-slate-900">
              {formatQty(line.quantity, line.item.unit)}
            </span>
            {showCosts && line.totalCost && (
              <span className="text-xs text-slate-500">
                {formatRupiah(line.totalCost)}
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
