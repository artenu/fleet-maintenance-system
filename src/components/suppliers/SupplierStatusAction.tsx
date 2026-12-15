// src/components/suppliers/SupplierStatusAction.tsx
import { useState } from "react";
import { Button } from "@/components/common";
import { useUpdateSupplierMutation } from "@/hooks/mutations";
import type { SupplierDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";

interface SupplierStatusActionProps {
  supplier: SupplierDto;
  notify: Notify;
  onDone: () => void;
}

/** Aktif / nonaktif. Supplier tidak pernah dihapus supaya riwayat PO tetap utuh. */
export default function SupplierStatusAction({ supplier, notify, onDone }: SupplierStatusActionProps) {
  const update = useUpdateSupplierMutation();
  const [isConfirming, setIsConfirming] = useState(false);
  const { isActive } = supplier;

  const changeStatus = () =>
    update.mutate(
      { id: supplier.id, payload: { isActive: !isActive } },
      {
        onSuccess: () => {
          notify("success", `${supplier.name} ${isActive ? "dinonaktifkan" : "diaktifkan"}`);
          onDone();
        },
        onError: (error) => notify("warning", "Status gagal diubah", error.message),
      },
    );

  if (!isActive) {
    return (
      <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm text-slate-700">Supplier ini nonaktif dan tidak bisa dipilih di PO baru.</p>
        <Button variant="outline" className="shrink-0" isLoading={update.isPending} onClick={changeStatus}>
          Aktifkan lagi
        </Button>
      </div>
    );
  }
  if (!isConfirming) {
    return (
      <Button variant="outline" onClick={() => setIsConfirming(true)}>
        Nonaktifkan supplier
      </Button>
    );
  }
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4">
      <p className="text-sm text-red-900">
        {supplier.name} tidak bisa dipilih lagi di PO baru. PO dan tagihan lamanya tetap tersimpan.
      </p>
      <Button variant="danger" className="shrink-0" isLoading={update.isPending} onClick={changeStatus}>
        Ya, nonaktifkan
      </Button>
    </div>
  );
}
