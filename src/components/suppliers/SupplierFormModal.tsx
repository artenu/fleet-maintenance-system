// src/components/suppliers/SupplierFormModal.tsx
import { useState, type SubmitEvent } from "react";
import { Button, Modal } from "@/components/common";
import { FormInput, TextArea } from "@/components/forms";
import { usePermissions } from "@/hooks/auth";
import {
  useCreateSupplierMutation,
  useUpdateSupplierMutation,
} from "@/hooks/mutations";
import type { SupplierDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import type { SupplierFormValues } from "@/types/SuppliersView";
import {
  EMPTY_SUPPLIER_FORM,
  hasErrors,
  paymentErrors,
  toSupplierForm,
  toSupplierPayload,
} from "@/utils/suppliers";
import SupplierCategoryField from "./SupplierCategoryField";
import SupplierPaymentFields from "./SupplierPaymentFields";
import SupplierStatusAction from "./SupplierStatusAction";

interface SupplierFormModalProps {
  /** null = supplier baru */
  supplier: SupplierDto | null;
  notify: Notify;
  onClose: () => void;
}

/** Tambah / ubah supplier. Gudang mengisi kontak; data pembayaran hanya Finance & Admin. */
export default function SupplierFormModal({
  supplier,
  notify,
  onClose,
}: SupplierFormModalProps) {
  const { canManagePurchasing: canEditPayment } = usePermissions();
  const create = useCreateSupplierMutation();
  const update = useUpdateSupplierMutation();
  const [form, setForm] = useState<SupplierFormValues>(
    supplier ? toSupplierForm(supplier) : EMPTY_SUPPLIER_FORM,
  );
  const errors = canEditPayment ? paymentErrors(form) : {};
  const isValid =
    Boolean(form.name.trim()) &&
    form.categories.length > 0 &&
    !hasErrors(errors);

  const set = <K extends keyof SupplierFormValues>(
    key: K,
    value: SupplierFormValues[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    if (!isValid) {
      return;
    }
    const payload = toSupplierPayload(form, canEditPayment);
    const result = {
      onSuccess: (saved: SupplierDto) => {
        notify("success", `${saved.name} disimpan`);
        onClose();
      },
      onError: (error: Error) =>
        notify("warning", "Supplier gagal disimpan", error.message),
    };
    if (supplier) {
      update.mutate({ id: supplier.id, payload }, result);
    } else {
      create.mutate(payload, result);
    }
  };

  const footer = (
    <div className="flex justify-end gap-2">
      <Button variant="outline" type="button" onClick={onClose}>
        Batal
      </Button>
      <Button
        variant="primary"
        type="submit"
        form="supplier-form"
        isLoading={create.isPending || update.isPending}
        disabled={!isValid}>
        Simpan
      </Button>
    </div>
  );

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={supplier ? `Ubah ${supplier.name}` : "Tambah supplier"}
      size="2xl"
      footer={footer}>
      <div className="space-y-5">
        <form id="supplier-form" onSubmit={handleSubmit} className="space-y-5">
          <FormInput
            label="Nama supplier"
            placeholder="mis. PT Boxer (Karet Medan)"
            maxLength={120}
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            required
          />
          <SupplierCategoryField
            value={form.categories}
            onChange={(categories) => set("categories", categories)}
          />
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              label="Nama kontak"
              maxLength={120}
              value={form.contactName}
              onChange={(e) => set("contactName", e.target.value)}
            />
            <FormInput
              label="Telepon / WhatsApp"
              maxLength={40}
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
            />
          </div>
          <FormInput
            label="Alamat"
            maxLength={300}
            value={form.address}
            onChange={(e) => set("address", e.target.value)}
          />
          <TextArea
            label="Catatan (opsional)"
            rows={2}
            maxLength={500}
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
          />
          {canEditPayment ? (
            <SupplierPaymentFields form={form} errors={errors} onChange={set} />
          ) : (
            <p className="border-t border-slate-100 pt-4 text-sm text-slate-600">
              Tempo bayar, NPWP, dan rekening diisi oleh Finance.
            </p>
          )}
        </form>
        {supplier && (
          <div className="border-t border-slate-100 pt-4">
            <SupplierStatusAction
              supplier={supplier}
              notify={notify}
              onDone={onClose}
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
