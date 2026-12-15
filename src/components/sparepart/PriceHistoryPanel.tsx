// src/components/sparepart/PriceHistoryPanel.tsx
import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { Button, DataStatus } from "@/components/common";
import { DateInput, FormInput, NumberInput, Select } from "@/components/forms";
import { usePermissions } from "@/hooks/auth";
import { useCreateItemPriceMutation } from "@/hooks/mutations";
import { useItemPricesQuery, useSuppliersQuery } from "@/hooks/queries";
import type { InventoryItemDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { formatDayMonthYear, getTodayDateOnly } from "@/utils/dateLabels";
import { formatRupiah, netUnitPrice } from "@/utils/sparepart";

interface PriceForm {
  listPrice: number;
  discountPercent: number;
  taxPercent: number;
  supplierId: string;
  validFrom: string;
  sourceNote: string;
}

const emptyForm = (taxPercent: number): PriceForm => ({
  listPrice: 0,
  discountPercent: 0,
  taxPercent,
  supplierId: "",
  validFrom: getTodayDateOnly(),
  sourceNote: "",
});

/** Riwayat harga (Finance): harga lama tetap tersimpan, harga baru ditambahkan */
export default function PriceHistoryPanel({
  item,
  notify,
}: {
  item: InventoryItemDto;
  notify: Notify;
}) {
  const { canManagePurchasing } = usePermissions();
  const prices = useItemPricesQuery(item.id, true);
  const suppliers = useSuppliersQuery();
  const create = useCreateItemPriceMutation();
  const [form, setForm] = useState<PriceForm | null>(null);

  const set = <K extends keyof PriceForm>(key: K, value: PriceForm[K]) =>
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form || form.listPrice <= 0) {
      return;
    }
    create.mutate(
      {
        itemId: item.id,
        payload: {
          listPrice: String(form.listPrice),
          discountPercent: form.discountPercent,
          taxPercent: form.taxPercent,
          supplierId: form.supplierId || undefined,
          validFrom: form.validFrom,
          sourceNote: form.sourceNote || undefined,
        },
      },
      {
        onSuccess: () => {
          notify("success", `Harga ${item.name} tersimpan`);
          setForm(null);
        },
        onError: (error) => notify("warning", "Harga gagal disimpan", error.message),
      },
    );
  };

  const supplierOptions = [
    { value: "", label: "Tanpa supplier" },
    ...(suppliers.data ?? []).map((s) => ({ value: s.id, label: s.name })),
  ];

  return (
    <div className="space-y-4">
      <DataStatus isLoading={prices.isLoading} error={prices.error} onRetry={() => void prices.refetch()} />
      {!form && canManagePurchasing && (
        <Button
          variant="outline"
          icon={Plus}
          onClick={() => setForm(emptyForm(item.currentPrice?.taxPercent ?? 11))}>
          Tambah harga baru
        </Button>
      )}
      {form && (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-slate-200 p-4">
          <div className="grid grid-cols-3 gap-3">
            <NumberInput label="Harga sebelum diskon" prefixText="Rp" value={form.listPrice} onChange={(v) => set("listPrice", v)} required />
            <NumberInput label="Diskon" suffixText="%" allowDecimals value={form.discountPercent} onChange={(v) => set("discountPercent", v)} />
            <NumberInput label="PPN" suffixText="%" allowDecimals value={form.taxPercent} onChange={(v) => set("taxPercent", v)} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Select label="Supplier" options={supplierOptions} value={form.supplierId} onChange={(e) => set("supplierId", e.target.value)} />
            <DateInput label="Berlaku mulai" value={form.validFrom} onChange={(e) => set("validFrom", e.target.value)} required />
            <FormInput label="Sumber" placeholder="mis. Price list DGMI Jan" value={form.sourceNote} onChange={(e) => set("sourceNote", e.target.value)} />
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-sm text-slate-600">
              Harga bersih:{" "}
              <strong className="text-slate-900">
                {formatRupiah(netUnitPrice({ ...form, discountAmount: 0 }))}
              </strong>
            </span>
            <div className="flex gap-2">
              <Button variant="outline" type="button" onClick={() => setForm(null)}>
                Batal
              </Button>
              <Button variant="primary" type="submit" isLoading={create.isPending} disabled={form.listPrice <= 0}>
                Simpan harga
              </Button>
            </div>
          </div>
        </form>
      )}
      <ul className="divide-y divide-slate-100">
        {(prices.data ?? []).map((price, index) => (
          <li key={price.id} className="flex items-start justify-between gap-4 py-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-bold text-slate-900">
                {formatRupiah(price.netPrice)}
                {index === 0 && price.validFrom <= getTodayDateOnly() && (
                  <span className="ml-2 text-xs font-bold text-emerald-700">Berlaku</span>
                )}
              </span>
              <span className="text-xs text-slate-500">
                {formatRupiah(price.listPrice)}
                {price.discountPercent > 0 ? ` − ${price.discountPercent}%` : ""}
                {price.taxPercent > 0 ? ` + PPN ${price.taxPercent}%` : ""}
                {price.supplier ? ` · ${price.supplier.name}` : ""}
              </span>
            </div>
            <div className="flex flex-col items-end text-xs text-slate-500">
              <span>Mulai {formatDayMonthYear(price.validFrom)}</span>
              {price.sourceNote && <span>{price.sourceNote}</span>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
