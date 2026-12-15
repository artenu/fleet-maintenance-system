// src/components/sparepart/ReceiveGoodsModal.tsx
import { useState, type FormEvent } from "react";
import { Button, Modal } from "@/components/common";
import { DateInput, FormInput, TextArea } from "@/components/forms";
import { useReceiveGoodsMutation } from "@/hooks/mutations";
import type { PurchaseOrderDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { formatDayMonthYear, getTodayDateOnly } from "@/utils/dateLabels";
import {
  EMPTY_RECEIVE_STATE,
  describeReceipt,
  hasReceipt,
  initialReceiveState,
  receiveLineError,
  toReceiptLine,
  type ReceiveLineState,
} from "@/utils/sparepart";
import EvidenceFilesInput from "./EvidenceFilesInput";
import ReceiveLineInput from "./ReceiveLineInput";

interface ReceiveGoodsModalProps {
  order: PurchaseOrderDto;
  notify: Notify;
  onClose: () => void;
}

/** Barang masuk dari PO: No. DO, foto DO bertanda tangan, jumlah diterima (ban: nomor seri; vulkanisir: ban kembali) */
export default function ReceiveGoodsModal({ order, notify, onClose }: ReceiveGoodsModalProps) {
  const receive = useReceiveGoodsMutation();
  const today = getTodayDateOnly();
  const open = order.items.filter((line) => line.remainingQuantity > 0);
  const [deliveryOrderNumber, setDeliveryOrderNumber] = useState("");
  const [receivedDate, setReceivedDate] = useState(today);
  const [states, setStates] = useState<Record<string, ReceiveLineState>>(
    Object.fromEntries(open.map((line) => [line.id, initialReceiveState(line)])),
  );
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState("");

  const stateOf = (lineId: string): ReceiveLineState => states[lineId] ?? EMPTY_RECEIVE_STATE;
  const lines = open.filter((line) => hasReceipt(stateOf(line.id)));
  const hasError = open.some((line) => receiveLineError(line, stateOf(line.id)) !== null);
  const isValid = Boolean(deliveryOrderNumber.trim() && files.length > 0 && lines.length > 0 && !hasError);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isValid) {
      return;
    }
    receive.mutate(
      {
        purchaseOrderId: order.id,
        deliveryOrderNumber: deliveryOrderNumber.trim(),
        receivedDate,
        notes: notes || undefined,
        items: lines.map((line) => toReceiptLine(line, stateOf(line.id))),
        files,
      },
      {
        onSuccess: (receipt) => {
          notify("success", `Barang ${order.poNumber} diterima`, `${receipt.receiptNumber} · ${describeReceipt(lines.map((line) => ({ line, value: stateOf(line.id) })))}.`);
          onClose();
        },
        onError: (error) => notify("warning", "Barang masuk gagal dicatat", error.message),
      },
    );
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Barang masuk · ${order.poNumber}`}
      description={`${order.supplier.name} · kirim diminta ${formatDayMonthYear(order.requestedDeliveryDate)}. Stok bertambah / ban terdaftar saat disimpan.`}
      size="xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <FormInput label="No. DO / surat jalan" placeholder="mis. SJ/DGMI/12/0045" value={deliveryOrderNumber} onChange={(e) => setDeliveryOrderNumber(e.target.value)} required />
          <DateInput label="Tanggal diterima" max={today} value={receivedDate} onChange={(e) => setReceivedDate(e.target.value)} required />
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-bold text-slate-700">Jumlah diterima baik (cocokkan dengan DO)</span>
          {open.map((line) => (
            <ReceiveLineInput
              key={line.id}
              line={line}
              value={stateOf(line.id)}
              onChange={(value) => setStates((prev) => ({ ...prev, [line.id]: value }))}
            />
          ))}
          <p className="text-xs text-slate-500">Isi 0 (atau pilih Belum kembali) untuk yang belum datang; sisanya tetap tercatat di PO.</p>
        </div>

        <EvidenceFilesInput
          label="Foto DO yang sudah ditandatangani"
          description="Wajib, sebagai bukti barang diterima."
          files={files}
          onChange={setFiles}
        />
        <TextArea label="Catatan (opsional)" rows={2} placeholder="mis. 1 jerigen penyok, diterima" value={notes} onChange={(e) => setNotes(e.target.value)} />

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" type="submit" isLoading={receive.isPending} disabled={!isValid}>
            Simpan barang masuk
          </Button>
        </div>
      </form>
    </Modal>
  );
}
