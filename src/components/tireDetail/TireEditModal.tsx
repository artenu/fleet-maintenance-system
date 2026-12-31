// src/components/tireDetail/TireEditModal.tsx
// Koreksi data ban (Admin, Finance, Gudang). Setiap perubahan tercatat di Log Aktivitas.
import { useMemo, useState, type SubmitEvent } from "react";
import { Button, Modal } from "@/components/common";
import {
  DateInput,
  FormInput,
  NumberInput,
  Select,
  TextArea,
} from "@/components/forms";
import { usePermissions } from "@/hooks/auth/usePermissions";
import { useUpdateTireMutation } from "@/hooks/mutations";
import { useTireBrandsQuery } from "@/hooks/queries";
import type { TireDto } from "@/types/apiDtos";
import { getTodayDateOnly } from "@/utils/dateLabels";
import {
  EDITABLE_RETREAD,
  hasTireChanges,
  needsReason,
  toTireEditValues,
  toUpdateTirePayload,
  validateTireEdit,
  type EditableRetreadStatus,
  type TireEditValues,
} from "@/utils/tireEdit";

interface TireEditModalProps {
  tire: TireDto;
  onClose: () => void;
  onSaved?: (tire: TireDto) => void;
}

const RETREAD_OPTIONS = EDITABLE_RETREAD.map((status) => ({
  value: status,
  label:
    status === "R0"
      ? "R0 · Ban baru"
      : `${status} · Vulkanisir ke-${status.slice(1)}`,
}));

export default function TireEditModal({
  tire,
  onClose,
  onSaved,
}: TireEditModalProps) {
  const { canEditTirePrice } = usePermissions();
  const update = useUpdateTireMutation();
  const brands = useTireBrandsQuery();
  const [initial] = useState(() => toTireEditValues(tire));
  const [values, setValues] = useState<TireEditValues>(initial);
  const [showErrors, setShowErrors] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const today = getTodayDateOnly();
  const errors = validateTireEdit(values, initial, today);
  const isValid = Object.keys(errors).length === 0;
  const fieldError = (key: keyof TireEditValues) =>
    showErrors ? errors[key] : undefined;
  const lockedByPo = tire.fromPurchaseOrder;

  const brandOptions = useMemo(
    () =>
      (brands.data ?? []).map((brand) => ({
        value: brand.id,
        label: brand.name,
      })),
    [brands.data],
  );

  const set = <K extends keyof TireEditValues>(
    key: K,
    value: TireEditValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setShowErrors(true);
    setServerError(null);
    if (!isValid) {
      return;
    }
    const payload = toUpdateTirePayload(values, initial, {
      canEditPrice: canEditTirePrice && !lockedByPo,
      expectedUpdatedAt: tire.updatedAt,
    });
    if (!hasTireChanges(payload)) {
      onClose();
      return;
    }
    update.mutate(
      { tireId: tire.id, payload },
      {
        onSuccess: (saved) => {
          onSaved?.(saved);
          onClose();
        },
        onError: (error) => setServerError(error.message),
      },
    );
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Edit data ban ${tire.serialNumber}`}
      description="Untuk koreksi salah input. Setiap perubahan tercatat di Log Aktivitas."
      size="xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <FormInput
            label="Nomor seri"
            required
            value={values.serialNumber}
            onChange={(e) => set("serialNumber", e.target.value)}
            error={fieldError("serialNumber")}
          />
          <Select
            label="Merk"
            options={brandOptions}
            value={values.brandId}
            onChange={(e) => set("brandId", e.target.value)}
          />
          <FormInput
            label="Ukuran"
            placeholder="11.00R20"
            value={values.size}
            onChange={(e) => set("size", e.target.value)}
          />
          <FormInput
            label="Pola tapak"
            value={values.treadPattern}
            onChange={(e) => set("treadPattern", e.target.value)}
          />
          <NumberInput
            label="Tahun produksi"
            value={values.productionYear || null}
            onChange={(value) => set("productionYear", value)}
          />
          <Select
            label="Status vulkanisir"
            options={RETREAD_OPTIONS}
            value={values.retreadStatus}
            onChange={(e) =>
              set("retreadStatus", e.target.value as EditableRetreadStatus)
            }
            helperText="Mengubah ini wajib isi alasan"
          />
          <DateInput
            label="Tanggal masuk gudang"
            value={values.warehouseEntryDate}
            max={today}
            onChange={(e) => set("warehouseEntryDate", e.target.value)}
            error={fieldError("warehouseEntryDate")}
            helperText="Mengubah ini wajib isi alasan"
          />
          <DateInput
            label="Tanggal beli"
            value={values.purchaseDate}
            disabled={lockedByPo}
            onChange={(e) => set("purchaseDate", e.target.value)}
            helperText={lockedByPo ? "Mengikuti data PO" : undefined}
          />
          <FormInput
            label="Supplier"
            value={values.supplierName}
            disabled={lockedByPo}
            onChange={(e) => set("supplierName", e.target.value)}
            helperText={lockedByPo ? "Mengikuti data PO" : undefined}
          />
          {canEditTirePrice ? (
            <NumberInput
              label="Harga beli"
              prefixText="Rp"
              allowDecimals
              value={values.purchasePrice}
              disabled={lockedByPo}
              onChange={(value) => set("purchasePrice", value)}
              helperText={lockedByPo ? "Mengikuti data PO" : undefined}
            />
          ) : null}
        </div>

        {needsReason(values, initial) ? (
          <TextArea
            label="Alasan perubahan"
            required
            rows={2}
            placeholder="Contoh: salah input saat data awal, ban sebenarnya R1"
            value={values.reason}
            onChange={(e) => set("reason", e.target.value)}
            error={fieldError("reason")}
          />
        ) : null}

        {serverError ? (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {serverError}
          </p>
        ) : null}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" type="submit" isLoading={update.isPending}>
            Simpan perubahan
          </Button>
        </div>
      </form>
    </Modal>
  );
}
