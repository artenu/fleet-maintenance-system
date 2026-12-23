// src/components/purchasing/PaymentModal.tsx
import { useState, type FormEvent } from "react";
import { Button, Modal } from "@/components/common";
import { DateInput, FormInput, NumberInput, Select, TextArea } from "@/components/forms";
import { EvidenceFilesInput } from "@/components/sparepart";
import { usePayInvoiceMutation } from "@/hooks/mutations";
import type { PaymentMethodDto, SupplierInvoiceDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { getTodayDateOnly } from "@/utils/dateLabels";
import { PAYMENT_METHOD_LABELS, formatRupiah } from "@/utils/sparepart";
import InvoiceItemsSummary from "./InvoiceItemsSummary";
import SupplierBankInfo from "./SupplierBankInfo";

interface PaymentModalProps {
  invoice: SupplierInvoiceDto;
  notify: Notify;
  onClose: () => void;
}

const METHOD_OPTIONS = (Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethodDto[]).map((method) => ({
  value: method,
  label: PAYMENT_METHOD_LABELS[method],
}));

const PROOF_HINT: Record<PaymentMethodDto, string> = {
  TRANSFER: "Screenshot / bukti transfer. Wajib.",
  CASH: "Foto kuitansi bertanda tangan supplier. Wajib.",
  COD: "Foto serah terima uang dengan supplier / kurir. Wajib.",
};

/** Catat pembayaran: metode, jumlah, referensi, bukti foto wajib */
export default function PaymentModal({ invoice, notify, onClose }: PaymentModalProps) {
  const pay = usePayInvoiceMutation();
  const today = getTodayDateOnly();
  // dikunci saat modal dibuka: setelah simpan data tagihan di-refresh (sisa jadi 0)
  // sebelum modal tertutup, jangan sampai muncul "Melebihi sisa tagihan"
  const [remaining] = useState(() => Number(invoice.remainingAmount));
  const [method, setMethod] = useState<PaymentMethodDto>("TRANSFER");
  const [paymentDate, setPaymentDate] = useState(today);
  const [amount, setAmount] = useState(remaining);
  const [reference, setReference] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState("");

  const tooMuch = amount > remaining + 0.001;
  const isValid = amount > 0 && !tooMuch && files.length > 0;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isValid) {
      return;
    }
    pay.mutate(
      {
        id: invoice.id,
        payload: {
          paymentDate,
          amount: amount.toFixed(2),
          method,
          reference: reference.trim() || undefined,
          notes: notes || undefined,
          files,
        },
      },
      {
        onSuccess: (saved) => {
          notify(
            "success",
            saved.status === "PAID" ? `Tagihan ${saved.invoiceNumber} lunas` : `Pembayaran ${saved.invoiceNumber} tercatat`,
            saved.status === "PAID" ? undefined : `Sisa ${formatRupiah(saved.remainingAmount)}.`,
          );
          onClose();
        },
        onError: (error) => notify("warning", "Pembayaran gagal dicatat", error.message),
      },
    );
  };

  return (
    <Modal isOpen onClose={onClose} title={`Catat pembayaran · ${invoice.invoiceNumber}`} description={`${invoice.supplier.name} · sisa ${formatRupiah(remaining)}`}
      size="2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <InvoiceItemsSummary invoice={invoice} />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Metode"
            isSearchable={false}
            options={METHOD_OPTIONS}
            value={method}
            onChange={(e) => setMethod(e.target.value as PaymentMethodDto)}
          />
          <DateInput label="Tanggal bayar" max={today} value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} required />
        </div>
        {method === "TRANSFER" && <SupplierBankInfo supplierId={invoice.supplier.id} />}
        <NumberInput
          label="Jumlah"
          prefixText="Rp"
          allowDecimals
          value={amount}
          onChange={setAmount}
          error={tooMuch ? `Melebihi sisa tagihan (${formatRupiah(remaining)})` : undefined}
        />
        <FormInput
          label={method === "TRANSFER" ? "No. referensi / bank (opsional)" : "Diterima oleh (opsional)"}
          placeholder={method === "TRANSFER" ? "mis. BCA · ref 2612150001" : "Nama penerima di pihak supplier"}
          value={reference}
          onChange={(e) => setReference(e.target.value)}
        />
        <EvidenceFilesInput label="Bukti pembayaran" description={PROOF_HINT[method]} files={files} onChange={setFiles} />
        <TextArea label="Catatan (opsional)" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" type="submit" isLoading={pay.isPending} disabled={!isValid}>
            Simpan pembayaran
          </Button>
        </div>
      </form>
    </Modal>
  );
}
