// src/components/purchasing/ItemFormModal.tsx
import { useState, type FormEvent } from "react";
import { Button, Modal } from "@/components/common";
import { FormInput, NumberInput, Select } from "@/components/forms";
import { useCreateInventoryItemMutation } from "@/hooks/mutations";
import { useInventoryCategoriesQuery, useTireBrandsQuery } from "@/hooks/queries";
import type { InventoryItemKind, InventoryUnitDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { ITEM_KIND_LABEL, UNIT_LABELS } from "@/utils/sparepart";

interface ItemFormModalProps {
  notify: Notify;
  onClose: () => void;
}

const KIND_HINT: Record<InventoryItemKind, string> = {
  PART: "Stok per jumlah (liter, kg, pcs). Tampil di Stok Sparepart.",
  TIRE: "Ban baru per jenis (merk + ukuran). Saat diterima dari PO, gudang mengisi nomor seri tiap ban.",
  SERVICE: "Jasa tanpa stok, mis. vulkanisir. Di PO, gudang memilih ban yang dikirim ke vendor.",
};

/** Kategori bawaan per jenis (seed: TIRE = Ban, SERVICE = Jasa) */
const KIND_CATEGORY: Partial<Record<InventoryItemKind, string>> = { TIRE: "TIRE", SERVICE: "SERVICE" };

const KIND_OPTIONS = (Object.keys(ITEM_KIND_LABEL) as InventoryItemKind[]).map((kind) => ({
  value: kind,
  label: ITEM_KIND_LABEL[kind],
}));
const UNIT_OPTIONS = (Object.keys(UNIT_LABELS) as InventoryUnitDto[]).map((unit) => ({ value: unit, label: UNIT_LABELS[unit] }));

/** Tambah barang ke katalog pembelian: sparepart, jenis ban, atau jasa */
export default function ItemFormModal({ notify, onClose }: ItemFormModalProps) {
  const categories = useInventoryCategoriesQuery();
  const brands = useTireBrandsQuery();
  const create = useCreateInventoryItemMutation();
  const [kind, setKind] = useState<InventoryItemKind>("TIRE");
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [unit, setUnit] = useState<InventoryUnitDto>("PCS");
  const [brandId, setBrandId] = useState("");
  const [size, setSize] = useState("");
  const [pattern, setPattern] = useState("");
  const [minimumStock, setMinimumStock] = useState(0);

  const isTire = kind === "TIRE";
  const defaultCategory = (categories.data ?? []).find((category) => category.code === KIND_CATEGORY[kind])?.id ?? "";
  const chosenCategory = categoryId || defaultCategory;
  const chosenUnit = kind === "PART" ? unit : "PCS";
  const isValid = Boolean(name.trim() && chosenCategory && (!isTire || (brandId && size.trim())));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isValid) {
      return;
    }
    create.mutate(
      {
        name: name.trim(),
        categoryId: chosenCategory,
        unit: chosenUnit,
        kind,
        ...(isTire ? { tireBrandId: brandId, tireSize: size.trim(), tireTreadPattern: pattern.trim() || undefined } : {}),
        ...(kind === "SERVICE" ? {} : { minimumStock }),
      },
      {
        onSuccess: (item) => {
          notify("success", `${item.name} ditambahkan`, `${item.itemCode} · isi harganya di Daftar harga.`);
          onClose();
        },
        onError: (error) => notify("warning", "Barang gagal ditambahkan", error.message),
      },
    );
  };

  return (
    <Modal isOpen onClose={onClose} title="Tambah barang" description={KIND_HINT[kind]} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Jenis"
            isSearchable={false}
            options={KIND_OPTIONS}
            value={kind}
            onChange={(e) => {
              setKind(e.target.value as InventoryItemKind);
              setCategoryId("");
            }}
          />
          <Select
            label="Kategori"
            isSearchable={false}
            options={(categories.data ?? []).map((category) => ({ value: category.id, label: category.name }))}
            value={chosenCategory}
            onChange={(e) => setCategoryId(e.target.value)}
          />
        </div>
        <FormInput
          label="Nama barang"
          placeholder={isTire ? "mis. Ban Bridgestone 11.00R20 Lug" : kind === "SERVICE" ? "mis. Jasa vulkanisir ban" : "mis. Filter oli J08E"}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        {isTire && (
          <div className="grid grid-cols-3 gap-3">
            <Select
              label="Merk ban"
              isSearchable
              placeholder="Pilih merk"
              options={(brands.data ?? []).map((brand) => ({ value: brand.id, label: brand.name }))}
              value={brandId}
              onChange={(e) => setBrandId(e.target.value)}
            />
            <FormInput label="Ukuran" placeholder="11.00R20" value={size} onChange={(e) => setSize(e.target.value)} required />
            <FormInput label="Pola tapak (opsional)" placeholder="Lug / Rib" value={pattern} onChange={(e) => setPattern(e.target.value)} />
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          {kind === "PART" && (
            <Select label="Satuan" isSearchable={false} options={UNIT_OPTIONS} value={unit} onChange={(e) => setUnit(e.target.value as InventoryUnitDto)} />
          )}
          {kind !== "SERVICE" && (
            <NumberInput
              label="Stok minimum"
              allowDecimals={kind === "PART"}
              value={minimumStock}
              onChange={setMinimumStock}
              helperText={isTire ? "Ban siap pakai di gudang; dipakai di Perlu dibeli" : "Dipakai di Perlu dibeli"}
            />
          )}
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" type="submit" isLoading={create.isPending} disabled={!isValid}>
            Simpan barang
          </Button>
        </div>
      </form>
    </Modal>
  );
}
