// src/components/suppliers/SupplierPaymentFields.tsx
import { FormInput } from "@/components/forms";
import type { SupplierFormErrors, SupplierFormValues } from "@/types/SuppliersView";

type PaymentFieldKey = "paymentTermDays" | "taxNumber" | "bankName" | "bankAccountNumber" | "bankAccountHolder";

interface SupplierPaymentFieldsProps {
  form: SupplierFormValues;
  errors: SupplierFormErrors;
  onChange: (key: PaymentFieldKey, value: string) => void;
}

/** Tempo bayar, NPWP, rekening: hanya Finance & Admin */
export default function SupplierPaymentFields({ form, errors, onChange }: SupplierPaymentFieldsProps) {
  return (
    <section className="space-y-4 border-t border-slate-100 pt-4">
      <span className="block text-xs font-bold text-slate-700">Data pembayaran</span>
      <div className="grid grid-cols-2 gap-4">
        <FormInput
          label="Tempo bayar"
          inputMode="numeric"
          suffixText="hari"
          helperText="0 = tunai / COD. Kosongkan jika belum disepakati."
          value={form.paymentTermDays}
          error={errors.paymentTermDays}
          onChange={(e) => onChange("paymentTermDays", e.target.value)}
        />
        <FormInput
          label="NPWP"
          inputMode="numeric"
          placeholder="15 atau 16 digit"
          value={form.taxNumber}
          error={errors.taxNumber}
          onChange={(e) => onChange("taxNumber", e.target.value)}
        />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <FormInput
          label="Bank"
          placeholder="mis. BCA"
          maxLength={60}
          value={form.bankName}
          error={errors.bankName}
          onChange={(e) => onChange("bankName", e.target.value)}
        />
        <FormInput
          label="Nomor rekening"
          inputMode="numeric"
          value={form.bankAccountNumber}
          error={errors.bankAccountNumber}
          onChange={(e) => onChange("bankAccountNumber", e.target.value)}
        />
        <FormInput
          label="Atas nama"
          maxLength={120}
          value={form.bankAccountHolder}
          error={errors.bankAccountHolder}
          onChange={(e) => onChange("bankAccountHolder", e.target.value)}
        />
      </div>
    </section>
  );
}
