// src/components/purchasing/ApproveOrderForm.tsx
import { Checkbox, NumberInput, Select } from "@/components/forms";
import type { PriceBasisDto, PurchaseOrderDto } from "@/types/apiDtos";
import {
  formatQty,
  formatRupiah,
  lineTotal,
  netUnitPrice,
  orderTotal,
  switchPriceBasis,
  type LinePrice,
  type LinePrices,
} from "@/utils/sparepart";

const BASIS_OPTIONS: Array<{ value: PriceBasisDto; label: string }> = [
  { value: "PER_UNIT", label: "Per ban" },
  { value: "PER_BATCH", label: "Per batch (borongan)" },
];

interface ApproveOrderFormProps {
  order: PurchaseOrderDto;
  prices: LinePrices;
  onChange: (lineId: string, patch: Partial<LinePrice>) => void;
}

/** Harga setiap baris PO (Finance) + pratinjau total */
export default function ApproveOrderForm({ order, prices, onChange }: ApproveOrderFormProps) {
  return (
    <div className="space-y-3">
      {order.items.map((line) => {
        const price = prices[line.id];
        if (!price) {
          return null;
        }
        const listed = line.priceListPrice;
        const isBatch = price.priceBasis === "PER_BATCH";
        const isRetread = line.item.kind === "SERVICE";
        const total = lineTotal(price, line.quantity);
        const changed = listed !== null && Number(listed.netPrice) !== netUnitPrice(price);
        return (
          <div key={line.id} className="space-y-2 rounded-xl border border-slate-200 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <strong className="block text-sm text-slate-900">{line.item.name}</strong>
                <span className="text-xs text-slate-500">
                  {formatQty(line.quantity, line.item.unit)}
                  {listed
                    ? ` · daftar harga ${formatRupiah(listed.netPrice)} (${listed.supplierName ?? "tanpa supplier"})`
                    : " · belum ada di daftar harga"}
                </span>
              </div>
              <div className="text-right">
                <strong className="block text-[15px] text-slate-900">{formatRupiah(total)}</strong>
                <span className="text-xs text-slate-500">{formatRupiah(isBatch ? total / line.quantity : netUnitPrice(price))} / {isRetread ? "ban" : "satuan"}</span>
              </div>
            </div>
            {isRetread && (
              <Select
                label="Vendor menagih"
                isSearchable={false}
                options={BASIS_OPTIONS}
                value={price.priceBasis}
                onChange={(e) => onChange(line.id, switchPriceBasis(price, e.target.value as PriceBasisDto, line.quantity))}
              />
            )}
            <div className="grid grid-cols-[1fr_120px_120px] gap-3">
              <NumberInput label={isBatch ? `Harga total untuk ${line.quantity} ban, sebelum diskon` : "Harga sebelum diskon"} prefixText="Rp" value={price.listPrice} onChange={(v) => onChange(line.id, { listPrice: v })} />
              <NumberInput label="Diskon" suffixText="%" allowDecimals value={price.discountPercent} onChange={(v) => onChange(line.id, { discountPercent: v })} />
              <NumberInput label="PPN" suffixText="%" allowDecimals value={price.taxPercent} onChange={(v) => onChange(line.id, { taxPercent: v })} />
            </div>
            {!isBatch && (changed || !listed) && price.listPrice > 0 && (
              <Checkbox
                checked={price.saveToPriceList}
                onChange={(checked) => onChange(line.id, { saveToPriceList: checked })}
                label="Simpan sebagai harga baru di daftar harga"
              />
            )}
          </div>
        );
      })}
      <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
        <span className="text-sm text-slate-600">Total PO (setelah diskon & PPN)</span>
        <strong className="text-lg text-slate-900">{formatRupiah(orderTotal(order, prices))}</strong>
      </div>
    </div>
  );
}
