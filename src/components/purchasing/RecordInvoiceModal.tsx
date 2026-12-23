// src/components/purchasing/RecordInvoiceModal.tsx
import { useState, type FormEvent } from "react";
import { Button, Modal } from "@/components/common";
import { DateInput, FormInput, NumberInput, TextArea } from "@/components/forms";
import { EvidenceFilesInput } from "@/components/sparepart";
import { useCreateInvoiceMutation } from "@/hooks/mutations";
import type { PurchaseOrderDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { formatDayMonthYear, getTodayDateOnly } from "@/utils/dateLabels";
import { formatPaymentTerm, formatRupiah } from "@/utils/sparepart";

interface RecordInvoiceModalProps {
  order: PurchaseOrderDto;
  notify: Notify;
  onClose: () => void;
}

const addDays = (date: string, days: number): string =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** Catat & cocokkan tagihan: harga PO × barang diterima = seharusnya ditagih */
export default function RecordInvoiceModal({ order, notify, onClose }: RecordInvoiceModalProps) {
  const create = useCreateInvoiceMutation();
  const today = getTodayDateOnly();
  // dikunci saat modal dibuka: setelah simpan PO di-refresh (belum ditagih jadi 0)
  // sebelum modal tertutup, jangan sampai muncul "Selisih" palsu
  const [expected] = useState(() => Number(order.totals?.uninvoicedAmount ?? 0));
  const term = order.paymentTermDays ?? order.supplier.paymentTermDays ?? 0;
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [taxInvoiceNumber, setTaxInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(today);
  const [dueDate, setDueDate] = useState<string | null>(null);
  const [total, setTotal] = useState(expected);
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState("");

  const due = dueDate ?? addDays(invoiceDate, term);
  const difference = Math.round((total - expected) * 100) / 100;
  const matches = Math.abs(difference) <= 1;
  const isValid = Boolean(invoiceNumber.trim() && total > 0 && files.length > 0 && due >= invoiceDate);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isValid) {
      return;
    }
    create.mutate(
      {
        purchaseOrderId: order.id,
        invoiceNumber: invoiceNumber.trim(),
        taxInvoiceNumber: taxInvoiceNumber.trim() || undefined,
        invoiceDate,
        dueDate: due,
        totalAmount: total.toFixed(2),
        notes: notes || undefined,
        files,
      },
      {
        onSuccess: (invoice) =>
          {
            notify(
              invoice.status === "ON_HOLD" ? "warning" : "success",
              invoice.status === "ON_HOLD" ? `Tagihan ${invoice.invoiceNumber} ditahan` : `Tagihan ${invoice.invoiceNumber} tercatat`,
              invoice.status === "ON_HOLD" ? (invoice.holdReason ?? undefined) : `Jatuh tempo ${formatDayMonthYear(invoice.dueDate)}.`,
            );
            onClose();
          },
        onError: (error) => notify("warning", "Tagihan gagal dicatat", error.message),
      },
    );
  };

  return (
    <Modal isOpen onClose={onClose} title={`Catat tagihan · ${order.poNumber}`} description={`${order.supplier.name} · ${formatPaymentTerm(term)}`} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          Seharusnya ditagih <strong className="text-slate-900">{formatRupiah(expected)}</strong>: harga PO × barang yang sudah
          diterima gudang dan belum ditagih.
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FormInput label="No. tagihan" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} required />
          <FormInput label="No. Faktur Pajak (opsional)" placeholder="010.000-26.xxxxxxxx" value={taxInvoiceNumber} onChange={(e) => setTaxInvoiceNumber(e.target.value)} />
          <DateInput label="Tanggal tagihan" max={today} value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} required />
          <DateInput
            label="Jatuh tempo"
            helperText="Samakan dengan tanggal di tagihan supplier"
            min={invoiceDate}
            value={due}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />
        </div>
        <NumberInput
          label="Total tagihan (termasuk PPN)"
          prefixText="Rp"
          allowDecimals
          value={total}
          onChange={setTotal}
          error={matches ? undefined : `Selisih ${formatRupiah(difference)} dari seharusnya: tagihan akan ditahan sampai disetujui`}
          helperText={matches ? "Cocok dengan PO & barang diterima" : undefined}
        />
        <EvidenceFilesInput label="Foto / PDF tagihan & Faktur Pajak" description="Wajib." files={files} onChange={setFiles} />
        <TextArea label="Catatan (opsional)" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" type="submit" isLoading={create.isPending} disabled={!isValid}>
            Simpan tagihan
          </Button>
        </div>
      </form>
    </Modal>
  );
}
