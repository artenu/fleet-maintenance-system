// src/components/tireInventory/TireSaleRequestModal.tsx
import { useState, type FormEvent } from "react";
import { HandCoins } from "lucide-react";
import { Button, Modal } from "@/components/common";
import { TextArea } from "@/components/forms";
import { useRequestTireSaleMutation } from "@/hooks/mutations";
import type { Notify } from "@/types/SparepartView";
import type { TireAsset } from "@/types/TireManagement/tires";

interface TireSaleRequestModalProps {
  tire: TireAsset;
  notify: Notify;
  onClose: () => void;
}

/** Ajukan ban AFKIR untuk dijual; harga, pembeli & bukti dicatat Finance di Pembelian */
export default function TireSaleRequestModal({ tire, notify, onClose }: TireSaleRequestModalProps) {
  const request = useRequestTireSaleMutation();
  const [note, setNote] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    request.mutate(
      { tireId: tire.id, payload: { note: note.trim() || undefined } },
      {
        onSuccess: () => {
          notify("success", `${tire.serialNumber} diajukan untuk dijual`, "Finance mencatat harga, pembeli, dan bukti.");
          onClose();
        },
        onError: (error) => notify("warning", "Pengajuan jual gagal", error.message),
      },
    );
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Ajukan jual ${tire.serialNumber}`}
      description={`${tire.brand} · ${tire.size}. Finance yang mencatat harga, pembeli, dan bukti penjualan.`}
      size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <TextArea
          label="Catatan untuk Finance (opsional)"
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="mis. Casing masih utuh, laku sebagai ban bekas"
        />
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" type="submit" icon={HandCoins} isLoading={request.isPending}>
            Ajukan jual
          </Button>
        </div>
      </form>
    </Modal>
  );
}
