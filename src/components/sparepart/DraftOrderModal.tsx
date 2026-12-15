// src/components/sparepart/DraftOrderModal.tsx
import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button, Modal } from "@/components/common";
import { DateInput, FormInput, NumberInput, Select, TextArea } from "@/components/forms";
import { useWarehouseDecision } from "@/hooks/auth";
import { useSaveDraftOrderMutation } from "@/hooks/mutations";
import { useSuppliersQuery } from "@/hooks/queries";
import type { InventoryItemDto, PurchaseOrderDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { getTodayDateOnly } from "@/utils/dateLabels";
import { allowsDecimals, formatQty, itemOptionHint } from "@/utils/sparepart";
import { orderSupplierChoice } from "@/utils/suppliers";
import RetreadTirePicker from "./RetreadTirePicker";

export interface DraftLine {
  itemId: string;
  quantity: number;
  /** Jasa vulkanisir: ban yang dikirim ke vendor (jumlah = banyaknya ban) */
  tireIds?: string[];
}

interface DraftOrderModalProps {
  items: InventoryItemDto[];
  /** Isi awal: dari Perlu dibeli, atau PO draft/ditolak yang diubah */
  initialLines: DraftLine[];
  initialSupplierId?: string;
  order?: PurchaseOrderDto | null;
  notify: Notify;
  onClose: () => void;
}

const addDays = (date: string, days: number): string =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

const isService = (item: InventoryItemDto | undefined): boolean => item?.kind === "SERVICE";

/** Baris siap dikirim: jasa memakai jumlah ban, ban & sparepart memakai jumlah yang diketik */
function toPayloadLine(line: DraftLine, item: InventoryItemDto | undefined): DraftLine {
  if (isService(item)) {
    const tireIds = line.tireIds ?? [];
    return { itemId: line.itemId, quantity: tireIds.length, tireIds };
  }
  return { itemId: line.itemId, quantity: line.quantity };
}

const isLineFilled = (line: DraftLine): boolean =>
  Boolean(line.itemId) && line.quantity > 0 && (line.tireIds === undefined || line.tireIds.length === line.quantity);

/** Draft PO oleh gudang: supplier, tanggal kirim diminta, barang & jumlah — tanpa harga */
export default function DraftOrderModal({
  items,
  initialLines,
  initialSupplierId,
  order,
  notify,
  onClose,
}: DraftOrderModalProps) {
  const { canDecide, headNames } = useWarehouseDecision();
  const suppliers = useSuppliersQuery();
  const save = useSaveDraftOrderMutation();
  const today = getTodayDateOnly();
  const [supplierId, setSupplierId] = useState(order?.supplier.id ?? initialSupplierId ?? "");
  const [deliveryDate, setDeliveryDate] = useState(
    order && order.requestedDeliveryDate >= today ? order.requestedDeliveryDate : addDays(today, 3),
  );
  const [address, setAddress] = useState(order?.deliveryAddress ?? "");
  const [notes, setNotes] = useState(order?.notes ?? "");
  const [lines, setLines] = useState<DraftLine[]>(
    initialLines.length > 0 ? initialLines : [{ itemId: "", quantity: 0 }],
  );

  const itemOf = (id: string) => items.find((i) => i.id === id);
  const usedIds = new Set(lines.map((l) => l.itemId));
  const payloadLines = lines.map((line) => toPayloadLine(line, itemOf(line.itemId)));
  const filled = payloadLines.filter(isLineFilled);
  const supplierChoice = orderSupplierChoice({
    suppliers: suppliers.data ?? [],
    selectedId: supplierId,
    lineKinds: lines.flatMap((line) => itemOf(line.itemId)?.kind ?? []),
    availableKinds: items.map((item) => item.kind),
  });
  const isValid =
    Boolean(supplierId && deliveryDate >= today && filled.length > 0 && filled.length === lines.length) &&
    !supplierChoice.error;

  const updateLine = (index: number, patch: Partial<DraftLine>) =>
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)));

  const submit = (andSubmit: boolean) => (event?: FormEvent) => {
    event?.preventDefault();
    if (!isValid) {
      return;
    }
    save.mutate(
      {
        id: order?.id ?? null,
        submit: andSubmit,
        payload: {
          supplierId,
          requestedDeliveryDate: deliveryDate,
          deliveryAddress: address || undefined,
          notes: notes || undefined,
          items: filled,
        },
      },
      {
        onSuccess: (saved) => {
          notify(
            "success",
            andSubmit ? `${saved.poNumber} diajukan ke Finance` : `Draft ${saved.poNumber} tersimpan`,
            andSubmit
              ? "Finance akan mengisi harga dan menyetujui PO."
              : canDecide
                ? undefined
                : `Menunggu ${headNames} mengajukan ke Finance.`,
          );
          onClose();
        },
        onError: (error) => notify("warning", "PO gagal disimpan", error.message),
      },
    );
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={order ? `Ubah ${order.poNumber}` : "Draft PO"}
      description="Tanpa harga: Finance mengisi harga dan menyetujui setiap PO."
      size="xl">
      <form onSubmit={submit(canDecide)} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Supplier"
            isSearchable
            placeholder="Pilih supplier"
            options={supplierChoice.options}
            error={supplierChoice.error}
            helperText="Vendor belum ada? Tambahkan di Master Data → Suppliers."
            emptyText="Belum ada supplier untuk barang ini"
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
          />
          <DateInput
            label="Tanggal kirim diminta"
            helperText="Tertulis di PO untuk supplier dan gudang"
            min={today}
            value={deliveryDate}
            onChange={(e) => setDeliveryDate(e.target.value)}
            required
          />
        </div>
        <FormInput label="Alamat kirim (opsional)" placeholder="mis. Gudang Pool Cakung" value={address} onChange={(e) => setAddress(e.target.value)} />

        <div className="space-y-2">
          <span className="block text-xs font-bold text-slate-700">Barang</span>
          {lines.map((line, index) => {
            const item = itemOf(line.itemId);
            return (
              <div key={index} className="grid grid-cols-[1fr_180px_40px] items-end gap-2">
                <Select
                  isSearchable
                  placeholder="Pilih barang"
                  options={items
                    .filter((i) => i.id === line.itemId || !usedIds.has(i.id))
                    .map((i) => ({ value: i.id, label: i.name, subLabel: itemOptionHint(i, formatQty(i.stockQuantity, i.unit)) }))}
                  value={line.itemId}
                  onChange={(e) => updateLine(index, { itemId: e.target.value, tireIds: isService(itemOf(e.target.value)) ? [] : undefined })}
                />
                <NumberInput
                  allowDecimals={allowsDecimals(item)}
                  disabled={isService(item)}
                  suffixText={item ? formatQty(0, item.unit).replace(/^0 /, "") : undefined}
                  value={isService(item) ? (line.tireIds?.length ?? 0) : line.quantity}
                  onChange={(v) => updateLine(index, { quantity: v })}
                  helperText={item?.packName && item.packSize ? `1 ${item.packName} = ${formatQty(item.packSize, item.unit)}` : undefined}
                />
                <Button
                  variant="ghost"
                  type="button"
                  icon={Trash2}
                  aria-label="Hapus baris"
                  disabled={lines.length === 1}
                  onClick={() => setLines((prev) => prev.filter((_, i) => i !== index))}
                />
                {isService(item) && (
                  <div className="col-span-3">
                    <RetreadTirePicker
                      selected={line.tireIds ?? []}
                      onChange={(tireIds) => updateLine(index, { tireIds, quantity: tireIds.length })}
                    />
                  </div>
                )}
              </div>
            );
          })}
          <Button variant="outline" type="button" size="sm" icon={Plus} onClick={() => setLines((prev) => [...prev, { itemId: "", quantity: 0 }])}>
            Tambah barang
          </Button>
        </div>

        <TextArea label="Catatan untuk Finance (opsional)" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
          {!canDecide && (
            <span className="mr-auto text-sm text-slate-600">Setelah disimpan, {headNames} yang mengajukan ke Finance.</span>
          )}
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          {canDecide && (
            <Button variant="outline" type="button" disabled={!isValid || save.isPending} onClick={() => submit(false)()}>
              Simpan draft
            </Button>
          )}
          <Button variant="primary" type="submit" className="shrink-0 whitespace-nowrap" isLoading={save.isPending} disabled={!isValid}>
            {canDecide ? "Ajukan ke Finance" : "Simpan draft"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
