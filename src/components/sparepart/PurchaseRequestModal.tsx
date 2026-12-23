// src/components/sparepart/PurchaseRequestModal.tsx
import { useState, type FormEvent } from "react";
import { PackagePlus, Plus, Trash2 } from "lucide-react";
import { Button, Modal } from "@/components/common";
import {
  DateInput,
  FormInput,
  NumberInput,
  Select,
  TextArea,
} from "@/components/forms";
import { useSaveRequestMutation } from "@/hooks/mutations";
import type { InventoryItemDto, PurchaseRequestDto } from "@/types/apiDtos";
import type { ItemGroup, Notify } from "@/types/SparepartView";
import { getTodayDateOnly } from "@/utils/dateLabels";
import {
  KINDS_OF_GROUP,
  allowsDecimals,
  formatQty,
  itemOptionHint,
  type RequestLine,
} from "@/utils/sparepart";
import ItemFormModal from "./ItemFormModal";
import RetreadTirePicker from "./RetreadTirePicker";

interface PurchaseRequestModalProps {
  /** Ban (ban & vulkanisir) atau sparepart: menentukan jenis barang baru yang boleh ditambah */
  group: ItemGroup;
  items: InventoryItemDto[];
  /** Isi awal: dari Perlu dibeli, atau kosong untuk permintaan baru */
  initialLines: RequestLine[];
  /** Permintaan draft / ditolak yang diubah */
  request?: PurchaseRequestDto | null;
  notify: Notify;
  onClose: () => void;
}

const addDays = (date: string, days: number): string =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000)
    .toISOString()
    .slice(0, 10);

const isService = (item: InventoryItemDto | undefined): boolean =>
  item?.kind === "SERVICE";

/** Baris siap dikirim: jasa memakai jumlah ban, ban & sparepart memakai jumlah yang diketik */
function toPayloadLine(
  line: RequestLine,
  item: InventoryItemDto | undefined,
): RequestLine {
  const notes = line.notes?.trim() || undefined;
  if (isService(item)) {
    const tireIds = line.tireIds ?? [];
    return { itemId: line.itemId, quantity: tireIds.length, tireIds, notes };
  }
  return { itemId: line.itemId, quantity: line.quantity, notes };
}

const isLineFilled = (line: RequestLine): boolean =>
  Boolean(line.itemId) &&
  line.quantity > 0 &&
  (line.tireIds === undefined || line.tireIds.length === line.quantity);

/** Barang baru masuk baris kosong pertama, atau jadi baris baru */
function withNewItem(lines: RequestLine[], itemId: string): RequestLine[] {
  const emptyIndex = lines.findIndex((line) => !line.itemId);
  if (emptyIndex === -1) {
    return [...lines, { itemId, quantity: 0 }];
  }
  return lines.map((line, i) =>
    i === emptyIndex ? { ...line, itemId } : line,
  );
}

/** Gudang meminta barang ke Purchasing: tanpa supplier & harga */
export default function PurchaseRequestModal({
  group,
  items: masterItems,
  initialLines,
  request,
  notify,
  onClose,
}: PurchaseRequestModalProps) {
  const save = useSaveRequestMutation();
  const today = getTodayDateOnly();
  const [neededDate, setNeededDate] = useState(
    request && request.neededDate >= today
      ? request.neededDate
      : addDays(today, 3),
  );
  const [notes, setNotes] = useState(request?.notes ?? "");
  const [lines, setLines] = useState<RequestLine[]>(
    initialLines.length > 0 ? initialLines : [{ itemId: "", quantity: 0 }],
  );
  const [isAddingItem, setIsAddingItem] = useState(false);
  // barang yang baru ditambah langsung bisa dipilih, sebelum daftar barang dimuat ulang
  const [addedItems, setAddedItems] = useState<InventoryItemDto[]>([]);
  const items = [
    ...masterItems,
    ...addedItems.filter(
      (added) => !masterItems.some((i) => i.id === added.id),
    ),
  ];

  const handleItemCreated = (item: InventoryItemDto) => {
    setAddedItems((prev) => [...prev, item]);
    setLines((prev) => withNewItem(prev, item.id));
  };

  const itemOf = (id: string) => items.find((i) => i.id === id);
  const usedIds = new Set(lines.map((l) => l.itemId));
  const filled = lines
    .map((line) => toPayloadLine(line, itemOf(line.itemId)))
    .filter(isLineFilled);
  const isValid =
    neededDate >= today && filled.length > 0 && filled.length === lines.length;

  const updateLine = (index: number, patch: Partial<RequestLine>) =>
    setLines((prev) =>
      prev.map((line, i) => (i === index ? { ...line, ...patch } : line)),
    );

  const submit = (andSend: boolean) => (event?: FormEvent) => {
    event?.preventDefault();
    if (!isValid) {
      return;
    }
    save.mutate(
      {
        id: request?.id ?? null,
        submit: andSend,
        payload: {
          neededDate,
          notes: notes.trim() || undefined,
          items: filled,
        },
      },
      {
        onSuccess: (saved) => {
          notify(
            "success",
            andSend
              ? `${saved.requestNumber} dikirim ke Purchasing`
              : `Draft ${saved.requestNumber} tersimpan`,
            andSend ? "Purchasing akan membuat PO ke supplier." : undefined,
          );
          onClose();
        },
        onError: (error) =>
          notify("warning", "Permintaan gagal disimpan", error.message),
      },
    );
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={
        request ? `Ubah ${request.requestNumber}` : "Buat permintaan pembelian"
      }
      description="Tulis barang yang perlu dibeli. Purchasing memilih supplier dan membuat PO."
      size="full">
      <form onSubmit={submit(true)} className="space-y-4">
        {request?.status === "REJECTED" && request.statusReason && (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
            <strong>Ditolak Purchasing:</strong> {request.statusReason}
          </p>
        )}
        <div className="max-w-xs">
          <DateInput
            label="Tanggal dibutuhkan"
            helperText="Purchasing memprioritaskan yang paling dekat"
            min={today}
            value={neededDate}
            onChange={(e) => setNeededDate(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-bold text-slate-700">Barang</span>
          {lines.map((line, index) => {
            const item = itemOf(line.itemId);
            return (
              <div
                key={index}
                className="grid grid-cols-[1fr_160px_1fr_40px] items-start gap-2">
                <Select
                  isSearchable
                  placeholder="Pilih barang"
                  options={items
                    .filter((i) => i.id === line.itemId || !usedIds.has(i.id))
                    .map((i) => ({
                      value: i.id,
                      label: i.name,
                      subLabel: itemOptionHint(
                        i,
                        formatQty(i.stockQuantity, i.unit),
                      ),
                    }))}
                  value={line.itemId}
                  onChange={(e) =>
                    updateLine(index, {
                      itemId: e.target.value,
                      tireIds: isService(itemOf(e.target.value))
                        ? []
                        : undefined,
                    })
                  }
                />
                <NumberInput
                  allowDecimals={allowsDecimals(item)}
                  disabled={isService(item)}
                  suffixText={
                    item
                      ? formatQty(0, item.unit).replace(/^0 /, "")
                      : undefined
                  }
                  value={
                    isService(item)
                      ? (line.tireIds?.length ?? 0)
                      : line.quantity
                  }
                  onChange={(v) => updateLine(index, { quantity: v })}
                  helperText={
                    item?.packName && item.packSize
                      ? `1 ${item.packName} = ${formatQty(item.packSize, item.unit)}`
                      : undefined
                  }
                />
                <FormInput
                  placeholder="Keperluan (opsional)"
                  value={line.notes ?? ""}
                  onChange={(e) => updateLine(index, { notes: e.target.value })}
                />
                <Button
                  variant="ghost"
                  type="button"
                  icon={Trash2}
                  aria-label="Hapus baris"
                  disabled={lines.length === 1}
                  onClick={() =>
                    setLines((prev) => prev.filter((_, i) => i !== index))
                  }
                />
                {isService(item) && (
                  <div className="col-span-4">
                    <RetreadTirePicker
                      selected={line.tireIds ?? []}
                      onChange={(tireIds) =>
                        updateLine(index, { tireIds, quantity: tireIds.length })
                      }
                    />
                  </div>
                )}
              </div>
            );
          })}
          <Button
            variant="outline"
            type="button"
            size="sm"
            icon={Plus}
            onClick={() =>
              setLines((prev) => [...prev, { itemId: "", quantity: 0 }])
            }>
            Tambah baris
          </Button>
          <p className="flex items-center gap-2 text-sm text-slate-600">
            Barang, merk, atau ukuran belum ada di daftar?
            <Button
              variant="ghost"
              type="button"
              size="sm"
              icon={PackagePlus}
              onClick={() => setIsAddingItem(true)}>
              Tambah barang baru
            </Button>
          </p>
        </div>

        <TextArea
          label="Catatan untuk Purchasing (opsional)"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          <Button
            variant="outline"
            type="button"
            disabled={!isValid || save.isPending}
            onClick={() => submit(false)()}>
            Simpan draft
          </Button>
          <Button
            variant="primary"
            type="submit"
            className="shrink-0 whitespace-nowrap"
            isLoading={save.isPending}
            disabled={!isValid}>
            Kirim ke Purchasing
          </Button>
        </div>
      </form>
      {isAddingItem && (
        <ItemFormModal
          kinds={KINDS_OF_GROUP[group]}
          notify={notify}
          onCreated={handleItemCreated}
          onClose={() => setIsAddingItem(false)}
        />
      )}
    </Modal>
  );
}
