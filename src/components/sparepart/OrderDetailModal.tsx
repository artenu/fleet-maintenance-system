// src/components/sparepart/OrderDetailModal.tsx
import type { ReactNode } from "react";
import { DataStatus, FactCard, Modal } from "@/components/common";
import type { PurchaseOrderDto } from "@/types/apiDtos";
import { ROLE_LABELS, type UserRole } from "@/types/auth/auth";
import { formatDayMonthYear } from "@/utils/dateLabels";
import {
  INVOICE_STATUS,
  PO_STATUS,
  describeDelivery,
  formatPaymentTerm,
  formatQty,
  formatRupiah,
} from "@/utils/sparepart";
import AttachmentLinks from "./AttachmentLinks";
import StatusBadge from "./StatusBadge";

interface OrderDetailModalProps {
  order: PurchaseOrderDto | undefined;
  isLoading: boolean;
  error: { message: string } | null;
  showPrices: boolean;
  /** Ganti tabel barang (mis. form harga Finance saat PO menunggu persetujuan) */
  linesSlot?: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
}

function describeReturn(tire: PurchaseOrderDto["items"][number]["tires"][number]): string {
  if (tire.rejectReason) {
    return " (ditolak vendor)";
  }
  return tire.returnedAt ? " (kembali)" : "";
}

function LinesTable({ order, showPrices }: { order: PurchaseOrderDto; showPrices: boolean }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-2">Barang</th>
            <th className="px-4 py-2">Dipesan</th>
            <th className="px-4 py-2">Diterima</th>
            {showPrices && <th className="px-4 py-2 text-right">Harga bersih</th>}
            {showPrices && <th className="px-4 py-2 text-right">Jumlah</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {order.items.map((line) => (
            <tr key={line.id}>
              <td className="px-4 py-2">
                <strong className="block text-slate-900">{line.item.name}</strong>
                <span className="text-xs text-slate-500">
                  {line.item.itemCode}
                  {line.item.partNumber ? ` · PN ${line.item.partNumber}` : ""}
                </span>
                {line.tires.length > 0 && (
                  <span className="block text-xs text-slate-600">
                    Ban: {line.tires.map((tire) => `${tire.serialNumber}${describeReturn(tire)}`).join(", ")}
                  </span>
                )}
                {line.requests.length > 0 && (
                  <span className="block text-xs text-slate-500">
                    Dari {[...new Set(line.requests.map((request) => request.requestNumber))].join(", ")}
                  </span>
                )}
              </td>
              <td className="px-4 py-2">{formatQty(line.quantity, line.item.unit)}</td>
              <td className="px-4 py-2">
                {formatQty(line.receivedQuantity, line.item.unit)}
                {line.rejectedQuantity > 0 && (
                  <span className="block text-xs text-red-700">
                    Ditolak vendor {formatQty(line.rejectedQuantity, line.item.unit)}
                  </span>
                )}
                {line.remainingQuantity > 0 && line.receivedQuantity > 0 && (
                  <span className="block text-xs text-amber-700">
                    Sisa {formatQty(line.remainingQuantity, line.item.unit)}
                  </span>
                )}
              </td>
              {showPrices && (
                <td className="px-4 py-2 text-right">
                  {formatRupiah(line.netUnitPrice)}
                  {line.priceBasis === "PER_BATCH" && <span className="block text-xs text-slate-500">per ban, dari harga batch</span>}
                </td>
              )}
              {showPrices && <td className="px-4 py-2 text-right font-bold">{formatRupiah(line.lineTotal)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Receipts({ order }: { order: PurchaseOrderDto }) {
  if (order.receipts.length === 0) {
    return null;
  }
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-extrabold text-slate-900">Barang diterima</h3>
      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        {order.receipts.map((receipt) => (
          <li key={receipt.id} className="flex items-start justify-between gap-4 px-4 py-3">
            <div className="flex flex-col gap-1">
              <span className="text-sm font-bold text-slate-900">
                DO {receipt.deliveryOrderNumber} · {formatDayMonthYear(receipt.receivedDate)}
              </span>
              <span className="text-xs text-slate-500">
                {receipt.items
                  .map(
                    (line) =>
                      `${line.item.name} ${formatQty(line.quantity, line.item.unit)}${
                        line.tires.length > 0 ? ` (${line.tires.map((tire) => `${tire.serialNumber}${tire.rejectReason ? ` ditolak: ${tire.rejectReason}` : ""}`).join(", ")})` : ""
                      }`,
                  )
                  .join(" · ")}
              </span>
              <AttachmentLinks files={receipt.attachments} />
            </div>
            <span className="shrink-0 text-xs text-slate-500">
              {receipt.receiptNumber} · {receipt.receivedByName ?? "-"}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Invoices({ order }: { order: PurchaseOrderDto }) {
  if (order.invoices.length === 0) {
    return null;
  }
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-extrabold text-slate-900">Tagihan</h3>
      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        {order.invoices.map((invoice) => (
          <li key={invoice.id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
            <span className="font-bold text-slate-900">{invoice.invoiceNumber}</span>
            <span className="text-slate-600">
              {formatRupiah(invoice.totalAmount)} · jatuh tempo {formatDayMonthYear(invoice.dueDate)}
            </span>
            <StatusBadge style={INVOICE_STATUS[invoice.status]} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Detail PO: barang, tanggal kirim, penerimaan DO; harga & tagihan untuk Finance */
/** "DGMI · dibuat Dewi Lestari (Admin Gudang) · disetujui Rudi Hermawan (Finance)" */
function describeSignatories(order: PurchaseOrderDto): string {
  const person = (name: string | null, role: UserRole | null) =>
    `${name ?? "-"}${role ? ` (${ROLE_LABELS[role]})` : ""}`;
  const approved = order.approvedByName ? ` · disetujui ${person(order.approvedByName, order.approvedByRole)}` : "";
  return `${order.supplier.name} · dibuat ${person(order.createdByName, order.createdByRole)}${approved}`;
}

export default function OrderDetailModal({
  order,
  isLoading,
  error,
  showPrices,
  linesSlot,
  footer,
  onClose,
}: OrderDetailModalProps) {
  const delivery = order ? describeDelivery(order) : "";
  return (
    <Modal
      isOpen
      onClose={onClose}
      title={order ? order.poNumber : "Purchase order"}
      description={order ? describeSignatories(order) : undefined}
      size="2xl"
      footer={footer}>
      <DataStatus isLoading={isLoading} error={error} />
      {order && (
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <StatusBadge style={PO_STATUS[order.status]} />
            {order.statusReason && <span className="text-sm text-slate-600">Alasan: {order.statusReason}</span>}
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FactCard
              label="Kirim diminta"
              value={formatDayMonthYear(order.requestedDeliveryDate)}
              sub={delivery || undefined}
              valueClassName={order.isLate ? "text-red-700" : "text-slate-900"}
            />
            <FactCard label="Termin bayar" value={formatPaymentTerm(order.paymentTermDays)} sub={order.sentAt ? `PO dikirim ${formatDayMonthYear(order.sentAt.slice(0, 10))}` : "PO belum dikirim ke supplier"} />
            {showPrices && order.totals ? (
              <FactCard label="Total PO" value={formatRupiah(order.totals.grandTotal)} sub={`Diterima ${formatRupiah(order.totals.receivedValue)} · belum ditagih ${formatRupiah(order.totals.uninvoicedAmount)}`} />
            ) : (
              <FactCard label="Alamat kirim" value={order.deliveryAddress ?? "-"} />
            )}
          </div>
          {order.notes && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">Catatan: {order.notes}</p>}
          {linesSlot ?? <LinesTable order={order} showPrices={showPrices} />}
          <Receipts order={order} />
          {showPrices && <Invoices order={order} />}
        </div>
      )}
    </Modal>
  );
}
