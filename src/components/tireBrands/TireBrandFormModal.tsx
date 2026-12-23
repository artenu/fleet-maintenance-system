// src/components/tireBrands/TireBrandFormModal.tsx
import { useState, type SubmitEvent } from "react";
import { Button, Modal } from "@/components/common";
import { FormInput, NumberInput, Select } from "@/components/forms";
import { useSaveTireBrandMutation } from "@/hooks/mutations";
import type { BrandTierDto, TireBrandDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import {
  BRAND_TIERS,
  BRAND_TIER_LABEL,
  DEFAULT_TOLERANCE,
  MAX_TOLERANCE,
  MIN_TOLERANCE,
  toBrandFormValues,
  validateBrandForm,
  type TireBrandFormValues,
} from "@/utils/tireBrands";

interface TireBrandFormModalProps {
  /** null = merk baru */
  brand: TireBrandDto | null;
  brands: TireBrandDto[];
  notify: Notify;
  onClose: () => void;
}

const TIER_OPTIONS = BRAND_TIERS.map((tier) => ({ value: tier, label: BRAND_TIER_LABEL[tier] }));

/** Admin: tambah / ubah merk ban. Pengali toleransi menggeser batas KM ban merk ini */
export default function TireBrandFormModal({ brand, brands, notify, onClose }: TireBrandFormModalProps) {
  const save = useSaveTireBrandMutation();
  const [form, setForm] = useState<TireBrandFormValues>(() => toBrandFormValues(brand));
  const errors = validateBrandForm(form, brands, brand?.id ?? null);
  const isValid = Object.keys(errors).length === 0;

  const set = <K extends keyof TireBrandFormValues>(key: K, value: TireBrandFormValues[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  /** Tier baru ikut membawa pengali bawaannya; Admin masih bisa mengubahnya */
  const changeTier = (tier: BrandTierDto) =>
    setForm((prev) => ({ ...prev, tier, toleranceMultiplier: DEFAULT_TOLERANCE[tier] }));

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    if (!isValid) {
      return;
    }
    save.mutate(
      {
        id: brand?.id ?? null,
        payload: {
          name: form.name.trim(),
          tier: form.tier,
          toleranceMultiplier: form.toleranceMultiplier,
          standardPrice: form.standardPrice > 0 ? `${form.standardPrice}.00` : undefined,
        },
      },
      {
        onSuccess: (saved) => {
          notify("success", `${saved.name} disimpan`, "Pilihan merk di form barang & ban ikut diperbarui.");
          onClose();
        },
        onError: (error) => notify("warning", "Merk gagal disimpan", error.message),
      },
    );
  };

  const footer = (
    <div className="flex justify-end gap-2">
      <Button variant="outline" type="button" onClick={onClose}>
        Batal
      </Button>
      <Button variant="primary" type="submit" form="tire-brand-form" isLoading={save.isPending} disabled={!isValid}>
        Simpan
      </Button>
    </div>
  );

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={brand ? `Ubah ${brand.name}` : "Tambah merk ban"}
      description="Tier dan pengali toleransi menentukan batas KM ban merk ini di Digital Twin dan analitik CPK."
      size="lg"
      footer={footer}>
      <form id="tire-brand-form" onSubmit={handleSubmit} className="space-y-4">
        <FormInput
          label="Nama merk"
          placeholder="mis. Dunlop"
          maxLength={80}
          value={form.name}
          error={form.name ? errors.name : undefined}
          onChange={(e) => set("name", e.target.value)}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Tier"
            isSearchable={false}
            options={TIER_OPTIONS}
            value={form.tier}
            onChange={(e) => changeTier(e.target.value as BrandTierDto)}
          />
          <NumberInput
            label="Pengali toleransi KM"
            allowDecimals
            suffixText="×"
            value={form.toleranceMultiplier}
            error={errors.toleranceMultiplier}
            helperText={`${MIN_TOLERANCE}–${MAX_TOLERANCE}. 1,2 = batas KM 20% lebih panjang`}
            onChange={(value) => set("toleranceMultiplier", value)}
          />
        </div>
        <NumberInput
          label="Harga acuan per ban (opsional)"
          prefixText="Rp"
          value={form.standardPrice}
          helperText="Hanya terlihat Admin & Finance"
          onChange={(value) => set("standardPrice", value)}
        />
        {brand && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Mengubah tier atau pengali langsung menggeser batas KM semua ban {brand.name} yang sedang terpasang.
          </p>
        )}
      </form>
    </Modal>
  );
}
