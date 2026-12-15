// src/components/purchasing/FinanceOrderModal.tsx
import { useState } from "react";
import { CheckCircle2, FilePlus2, Printer, Send, XCircle } from "lucide-react";
import { Button } from "@/components/common";
import { NumberInput } from "@/components/forms";
import { OrderDetailModal, ReasonModal } from "@/components/sparepart";
import {
  useApproveOrderMutation,
  useOrderActionMutation,
  useOrderReasonMutation,
} from "@/hooks/mutations";
import { usePermissions } from "@/hooks/auth";
import { usePurchaseOrderQuery } from "@/hooks/queries";
import type { PurchaseOrderDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import {
  initialLinePrices,
  openPurchaseOrderDocument,
  type LinePrice,
  type LinePrices,
} from "@/utils/sparepart";
import ApproveOrderForm from "./ApproveOrderForm";
import RecordInvoiceModal from "./RecordInvoiceModal";

interface FinanceOrderModalProps {
  orderId: string;
  companyName: string;
  notify: Notify;
  onClose: () => void;
}

type ReasonAction = "reject" | "cancel" | "close";

const REASON_COPY: Record<ReasonAction, { title: string; placeholder: string; confirm: string }> = {
  reject: { title: "Tolak PO", placeholder: "mis. Harga naik, minta penawaran ulang ke supplier", confirm: "Tolak PO" },
  cancel: { title: "Batalkan PO", placeholder: "mis. Supplier tidak bisa mengirim", confirm: "Batalkan PO" },
  close: { title: "Tutup PO", placeholder: "mis. Sisa barang tidak tersedia di supplier", confirm: "Tutup PO" },
};

/** Finance: isi harga & setujui / tolak; kirim & cetak PO; tutup sisa; catat tagihan */
export default function FinanceOrderModal({ orderId, companyName, notify, onClose }: FinanceOrderModalProps) {
  const { canManagePurchasing, canDecidePurchasing } = usePermissions();
  const query = usePurchaseOrderQuery(orderId);
  const approve = useApproveOrderMutation();
  const action = useOrderActionMutation();
  const reason = useOrderReasonMutation();
  const [prices, setPrices] = useState<LinePrices | null>(null);
  const [term, setTerm] = useState<number | null>(null);
  const [reasonAction, setReasonAction] = useState<ReasonAction | null>(null);
  const [recordInvoice, setRecordInvoice] = useState(false);
  const order = query.data;

  const isSubmitted = order?.status === "SUBMITTED";
  const isReview = isSubmitted && canDecidePurchasing;
  const linePrices = prices ?? (order && isReview ? initialLinePrices(order) : {});
  const paymentTerm = term ?? order?.paymentTermDays ?? order?.supplier.paymentTermDays ?? 30;
  const allPriced = Boolean(order) && Object.values(linePrices).every((p) => p.listPrice > 0);

  const changeLine = (lineId: string, patch: Partial<LinePrice>) =>
    setPrices({ ...linePrices, [lineId]: { ...linePrices[lineId], ...patch } });

  const doApprove = (target: PurchaseOrderDto) =>
    approve.mutate(
      {
        id: target.id,
        payload: {
          paymentTermDays: paymentTerm,
          items: target.items.map((line) => {
            const price = linePrices[line.id];
            return {
              purchaseOrderItemId: line.id,
              priceBasis: price.priceBasis,
              listPrice: String(price.listPrice),
              discountPercent: price.discountPercent,
              discountAmount: String(price.discountAmount),
              taxPercent: price.taxPercent,
              saveToPriceList: price.saveToPriceList,
            };
          }),
        },
      },
      {
        onSuccess: (saved) => notify("success", `${saved.poNumber} disetujui`, "Cetak PO lalu kirim ke supplier."),
        onError: (error) => notify("warning", "PO gagal disetujui", error.message),
      },
    );

  const markSent = (target: PurchaseOrderDto) =>
    action.mutate(
      { id: target.id, action: "send" },
      {
        onSuccess: () => notify("success", `${target.poNumber} ditandai terkirim`),
        onError: (error) => notify("warning", "Gagal menandai terkirim", error.message),
      },
    );

  const print = (target: PurchaseOrderDto) => {
    if (!openPurchaseOrderDocument(target, companyName)) {
      notify("warning", "Jendela cetak diblokir browser", "Izinkan pop-up untuk halaman ini.");
    }
  };

  const canInvoice = canManagePurchasing && Boolean(order?.totals && Number(order.totals.uninvoicedAmount) > 0);
  const isAwaiting = order?.status === "APPROVED" || order?.status === "PARTIALLY_RECEIVED";
  const hasPrices = Boolean(order?.totals);

  const footer = order ? (
    <div className="flex w-full items-center justify-between gap-2">
      <div className="flex gap-2">
        {isReview && (
          <Button variant="ghost" icon={XCircle} onClick={() => setReasonAction("reject")}>
            Tolak
          </Button>
        )}
        {canDecidePurchasing && order.status === "APPROVED" && order.receipts.length === 0 && (
          <Button variant="ghost" icon={XCircle} onClick={() => setReasonAction("cancel")}>
            Batalkan
          </Button>
        )}
        {canDecidePurchasing && order.status === "PARTIALLY_RECEIVED" && (
          <Button variant="ghost" onClick={() => setReasonAction("close")}>
            Tutup sisa PO
          </Button>
        )}
      </div>
      <div className="flex items-center gap-2">
        {isSubmitted && !isReview && (
          <span className="text-sm font-semibold text-amber-700">Menunggu keputusan Kepala Finance</span>
        )}
        {isReview && (
          <Button
            variant="primary"
            icon={CheckCircle2}
            className="whitespace-nowrap"
            isLoading={approve.isPending}
            disabled={!allPriced}
            onClick={() => doApprove(order)}>
            Setujui PO
          </Button>
        )}
        {hasPrices && (
          <Button variant="outline" icon={Printer} onClick={() => print(order)}>
            Cetak PO
          </Button>
        )}
        {canManagePurchasing && isAwaiting && !order.sentAt && (
          <Button variant="outline" icon={Send} isLoading={action.isPending} onClick={() => markSent(order)}>
            Tandai terkirim
          </Button>
        )}
        {canInvoice && (
          <Button variant="primary" icon={FilePlus2} onClick={() => setRecordInvoice(true)}>
            Catat tagihan
          </Button>
        )}
      </div>
    </div>
  ) : undefined;

  if (order && recordInvoice) {
    return <RecordInvoiceModal order={order} notify={notify} onClose={() => setRecordInvoice(false)} />;
  }

  return (
    <>
      <OrderDetailModal
        order={order}
        isLoading={query.isLoading}
        error={query.error}
        showPrices
        linesSlot={
          order && isReview ? (
            <div className="space-y-3">
              <ApproveOrderForm order={order} prices={linePrices} onChange={changeLine} />
              <NumberInput
                label="Termin bayar ke supplier"
                suffixText="hari"
                helperText="0 = tunai / COD. Jatuh tempo tagihan terisi otomatis dari termin ini."
                value={paymentTerm}
                onChange={setTerm}
              />
            </div>
          ) : undefined
        }
        footer={footer}
        onClose={onClose}
      />
      {order && reasonAction && (
        <ReasonModal
          isOpen
          title={`${REASON_COPY[reasonAction].title} ${order.poNumber}`}
          description={reasonAction === "reject" ? "Gudang bisa merevisi dan mengajukan lagi." : undefined}
          placeholder={REASON_COPY[reasonAction].placeholder}
          confirmLabel={REASON_COPY[reasonAction].confirm}
          isPending={reason.isPending}
          onClose={() => setReasonAction(null)}
          onConfirm={(text) =>
            reason.mutate(
              { id: order.id, action: reasonAction, reason: text },
              {
                onSuccess: () => {
                  notify("success", `${order.poNumber}: ${REASON_COPY[reasonAction].confirm.toLowerCase()} berhasil`);
                  setReasonAction(null);
                },
                onError: (error) => notify("warning", "Aksi PO gagal", error.message),
              },
            )
          }
        />
      )}
    </>
  );
}
