// src/components/sparepart/AdjustStockModal.tsx
import { useState, type FormEvent } from "react";
import { Button, Modal } from "@/components/common";
import { NumberInput, Select, TextArea } from "@/components/forms";
import { useAdjustStockMutation } from "@/hooks/mutations";
import type { InventoryItemDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { formatQty } from "@/utils/sparepart";

interface AdjustStockModalProps {
  items: InventoryItemDto[];
  notify: Notify;
  onClose: () => void;
}

/** Stok opname / stok awal: isi jumlah fisik, sistem mencatat selisihnya */
export default function AdjustStockModal({ items, notify, onClose }: AdjustStockModalProps) {
  const adjust = useAdjustStockMutation();
  const [itemId, setItemId] = useState("");
  const [counted, setCounted] = useState<number | null>(null);
  const [reason, setReason] = useState("Stok opname");

  const item = items.find((i) => i.id === itemId) ?? null;
  const difference = item && counted !== null ? counted - item.stockQuantity : 0;
  const isValid = Boolean(item && counted !== null && counted >= 0 && difference !== 0 && reason.trim());

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!item || counted === null || !isValid) {
      return;
    }
    adjust.mutate(
      { itemId: item.id, payload: { countedQuantity: counted, reason: reason.trim() } },
      {
        onSuccess: () => {
          notify("success", `Stok ${item.name} menjadi ${formatQty(counted, item.unit)}`);
          onClose();
        },
        onError: (error) => notify("warning", "Stok opname gagal disimpan", error.message),
      },
    );
  };

  return (
    <Modal isOpen onClose={onClose} title="Stok opname" description="Isi jumlah fisik hasil hitung di gudang, bukan selisihnya." size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label="Barang"
          isSearchable
          placeholder="Pilih barang"
          options={items.map((i) => ({ value: i.id, label: i.name, subLabel: `Sistem ${formatQty(i.stockQuantity, i.unit)}` }))}
          value={itemId}
          onChange={(e) => setItemId(e.target.value)}
        />
        <NumberInput
          label="Jumlah fisik"
          suffixText={item ? formatQty(0, item.unit).replace(/^0 /, "") : undefined}
          allowDecimals
          value={counted}
          onChange={setCounted}
          required
        />
        <TextArea label="Alasan" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} required />
        {item && counted !== null && (
          <div className="rounded-xl border border-blue-200 bg-blue-50/80 p-3 text-sm text-blue-900">
            {difference === 0
              ? "Sama dengan stok sistem, tidak ada yang dikoreksi."
              : `Selisih ${difference > 0 ? "+" : ""}${formatQty(difference, item.unit)} akan dicatat.`}
          </div>
        )}
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" type="submit" isLoading={adjust.isPending} disabled={!isValid}>
            Simpan
          </Button>
        </div>
      </form>
    </Modal>
  );
}
