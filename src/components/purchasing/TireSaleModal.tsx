// src/components/purchasing/TireSaleModal.tsx
import { useState, type FormEvent } from "react";
import { Button, Modal } from "@/components/common";
import { DateInput, FormInput, NumberInput, TextArea } from "@/components/forms";
import { EvidenceFilesInput } from "@/components/sparepart";
import { useRecordTireSaleMutation } from "@/hooks/mutations";
import type { TireDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { getTodayDateOnly } from "@/utils/dateLabels";
import { formatRupiah } from "@/utils/sparepart";

interface TireSaleModalProps {
  tire: TireDto;
  notify: Notify;
  onClose: () => void;
}

/** Finance mencatat penjualan ban AFKIR: harga, pembeli, tanggal, bukti wajib */
export default function TireSaleModal({ tire, notify, onClose }: TireSaleModalProps) {
  const sale = useRecordTireSaleMutation();
  const today = getTodayDateOnly();
  const [price, setPrice] = useState(0);
  const [buyer, setBuyer] = useState("");
  const [date, setDate] = useState(today);
  const [reason, setReason] = useState(tire.saleRequestNote ?? "Ban AFKIR dijual");
  const [files, setFiles] = useState<File[]>([]);

  const isValid = price > 0 && buyer.trim().length > 0 && reason.trim().length > 0 && files.length > 0;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isValid) {
      return;
    }
    sale.mutate(
      {
        tireId: tire.id,
        payload: {
          disposition: "SOLD",
          disposedAt: date,
          reason: reason.trim(),
          salePrice: price.toFixed(2),
          buyerName: buyer.trim(),
          files,
        },
      },
      {
        onSuccess: () => {
          notify("success", `Ban ${tire.serialNumber} terjual`, `${formatRupiah(price)} · masuk rekap pemasukan.`);
          onClose();
        },
        onError: (error) => notify("warning", "Penjualan gagal dicatat", error.message),
      },
    );
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Jual ban ${tire.serialNumber}`}
      description={`${tire.brand.name}${tire.size ? ` · ${tire.size}` : ""} · AFKIR di gudang. Status akhir ban menjadi Dijual.`}
      size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <NumberInput label="Harga jual" prefixText="Rp" value={price} onChange={setPrice} required />
          <DateInput label="Tanggal jual" max={today} value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <FormInput label="Pembeli" placeholder="mis. CV Karet Bekas Jaya" value={buyer} onChange={(e) => setBuyer(e.target.value)} required />
        <TextArea label="Keterangan" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
        <EvidenceFilesInput
          label="Bukti penjualan"
          description="Kuitansi atau bukti transfer dari pembeli. Wajib."
          files={files}
          onChange={setFiles}
        />
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" type="submit" isLoading={sale.isPending} disabled={!isValid}>
            Simpan penjualan
          </Button>
        </div>
      </form>
    </Modal>
  );
}
