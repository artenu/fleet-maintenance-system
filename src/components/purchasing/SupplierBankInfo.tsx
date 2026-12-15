// src/components/purchasing/SupplierBankInfo.tsx
import { useSuppliersQuery } from "@/hooks/queries";

/** Rekening tujuan transfer dari master supplier, supaya tidak salah kirim */
export default function SupplierBankInfo({ supplierId }: { supplierId: string }) {
  const suppliers = useSuppliersQuery();
  const supplier = suppliers.data?.find((item) => item.id === supplierId);
  if (!supplier) {
    return null;
  }
  if (!supplier.bankAccountNumber) {
    return (
      <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
        Rekening {supplier.name} belum diisi. Lengkapi di Master Data → Suppliers.
      </p>
    );
  }
  return (
    <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
      Transfer ke{" "}
      <strong className="text-slate-900">
        {supplier.bankName} {supplier.bankAccountNumber}
      </strong>{" "}
      a.n. {supplier.bankAccountHolder}
    </p>
  );
}
