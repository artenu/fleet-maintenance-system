// src/components/purchasing/InvoiceDetailModal.tsx
import { useState } from "react";
import { Ban, Banknote, Unlock } from "lucide-react";
import { Button, Modal } from "@/components/common";
import { AttachmentLinks, LabeledValue, ReasonModal, StatusBadge } from "@/components/sparepart";
import { usePermissions } from "@/hooks/auth";
import { useInvoiceReasonMutation, useVoidPaymentMutation } from "@/hooks/mutations";
import type { SupplierInvoiceDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { formatDayMonthYear } from "@/utils/dateLabels";
import { DUE_STATE, INVOICE_STATUS, PAYMENT_METHOD_LABELS, describeDue, formatRupiah } from "@/utils/sparepart";
import PaymentModal from "./PaymentModal";

interface InvoiceDetailModalProps {
  invoice: SupplierInvoiceDto;
  notify: Notify;
  onClose: () => void;
}

type Pending =
  | { kind: "release" | "cancel" }
  | { kind: "void"; paymentId: string }
  | null;

const PAYABLE = new Set(["UNPAID", "PARTIALLY_PAID"]);

const REASON_COPY = {
  release: { title: "Setujui tagihan ditahan", placeholder: "mis. Supplier mengirim sisa 5 kg grease, sudah diterima gudang", confirm: "Setujui" },
  cancel: { title: "Batalkan tagihan", placeholder: "mis. Supplier menerbitkan tagihan revisi", confirm: "Batalkan tagihan" },
  void: { title: "Batalkan pembayaran", placeholder: "mis. Salah input jumlah", confirm: "Batalkan pembayaran" },
} as const;

/** Detail tagihan: cocokkan dengan PO, riwayat pembayaran + bukti, aksi bayar / tahan */
export default function InvoiceDetailModal({ invoice, notify, onClose }: InvoiceDetailModalProps) {
  const { canManagePurchasing, canDecidePurchasing } = usePermissions();
  const reasonAction = useInvoiceReasonMutation();
  const voidPayment = useVoidPaymentMutation();
  const [paying, setPaying] = useState(false);
  const [pending, setPending] = useState<Pending>(null);
  const difference = Number(invoice.difference);
  const canCancel = canDecidePurchasing && invoice.payments.every((payment) => payment.voidedAt);

  const confirmReason = (reason: string) => {
    if (!pending) {
      return;
    }
    const done = {
      onSuccess: () => {
        notify("success", `${REASON_COPY[pending.kind].confirm} berhasil`);
        setPending(null);
        onClose();
      },
      onError: (error: Error) => notify("warning", `${REASON_COPY[pending.kind].title} gagal`, error.message),
    };
    if (pending.kind === "void") {
      voidPayment.mutate({ paymentId: pending.paymentId, reason }, done);
    } else {
      reasonAction.mutate({ id: invoice.id, action: pending.kind, reason }, done);
    }
  };

  if (paying) {
    return <PaymentModal invoice={invoice} notify={notify} onClose={onClose} />;
  }

  const footer = (
    <div className="flex w-full items-center justify-between gap-2">
      <div>
        {invoice.status !== "PAID" && invoice.status !== "CANCELLED" && canCancel && (
          <Button variant="ghost" icon={Ban} onClick={() => setPending({ kind: "cancel" })}>
            Batalkan tagihan
          </Button>
        )}
      </div>
      <div className="flex gap-2">
        {canDecidePurchasing && invoice.status === "ON_HOLD" && (
          <Button variant="outline" icon={Unlock} onClick={() => setPending({ kind: "release" })}>
            Setujui & lepas tahanan
          </Button>
        )}
        {canManagePurchasing && PAYABLE.has(invoice.status) && (
          <Button variant="primary" icon={Banknote} onClick={() => setPaying(true)}>
            Catat pembayaran
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <Modal
        isOpen={!pending}
        onClose={onClose}
        title={`Tagihan ${invoice.invoiceNumber}`}
        description={`${invoice.supplier.name} · ${invoice.purchaseOrder.poNumber}`}
        size="lg"
        footer={footer}>
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <StatusBadge style={INVOICE_STATUS[invoice.status]} />
            {PAYABLE.has(invoice.status) && <StatusBadge style={DUE_STATE[invoice.dueState]} />}
          </div>
          {invoice.status === "ON_HOLD" && invoice.holdReason && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              <strong>Ditahan:</strong> {invoice.holdReason}
            </div>
          )}
          <div className="grid grid-cols-3 gap-4">
            <LabeledValue label="Tanggal tagihan">{formatDayMonthYear(invoice.invoiceDate)}</LabeledValue>
            <LabeledValue label="Jatuh tempo">
              {formatDayMonthYear(invoice.dueDate)} · {describeDue(invoice)}
            </LabeledValue>
            <LabeledValue label="Faktur Pajak">{invoice.taxInvoiceNumber ?? "-"}</LabeledValue>
            <LabeledValue label="Total tagihan">{formatRupiah(invoice.totalAmount)}</LabeledValue>
            <LabeledValue label="Seharusnya (PO × diterima)">
              {formatRupiah(invoice.expectedAmount)}
              {Math.abs(difference) > 1 && <span className="ml-1 text-red-700">(selisih {formatRupiah(difference)})</span>}
            </LabeledValue>
            <LabeledValue label="Sisa">{formatRupiah(invoice.remainingAmount)}</LabeledValue>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Dokumen tagihan</span>
            <AttachmentLinks files={invoice.attachments} />
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Pembayaran</span>
            {invoice.payments.length === 0 && <p className="text-sm text-slate-500">Belum ada pembayaran.</p>}
            {invoice.payments.map((payment) => (
              <div
                key={payment.id}
                className={`flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3 ${payment.voidedAt ? "opacity-60" : ""}`}>
                <div className="flex flex-col gap-1">
                  <span className={`text-sm font-bold text-slate-900 ${payment.voidedAt ? "line-through" : ""}`}>
                    {formatRupiah(payment.amount)} · {PAYMENT_METHOD_LABELS[payment.method]}
                  </span>
                  <span className="text-xs text-slate-500">
                    {formatDayMonthYear(payment.paymentDate)}
                    {payment.reference ? ` · ${payment.reference}` : ""} · {payment.recordedByName ?? "-"}
                  </span>
                  {payment.voidedAt && <span className="text-xs text-red-700">Dibatalkan: {payment.voidReason}</span>}
                  <AttachmentLinks files={payment.attachments} />
                </div>
                {canDecidePurchasing && !payment.voidedAt && (
                  <Button size="sm" variant="ghost" onClick={() => setPending({ kind: "void", paymentId: payment.id })}>
                    Batalkan
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      </Modal>
      {pending && (
        <ReasonModal
          isOpen
          title={`${REASON_COPY[pending.kind].title} · ${invoice.invoiceNumber}`}
          placeholder={REASON_COPY[pending.kind].placeholder}
          confirmLabel={REASON_COPY[pending.kind].confirm}
          isPending={reasonAction.isPending || voidPayment.isPending}
          onClose={() => setPending(null)}
          onConfirm={confirmReason}
        />
      )}
    </>
  );
}
