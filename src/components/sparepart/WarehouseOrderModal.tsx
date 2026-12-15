// src/components/sparepart/WarehouseOrderModal.tsx
import { useState } from "react";
import { PackageCheck, Pencil, Send, XCircle } from "lucide-react";
import { Button } from "@/components/common";
import { useWarehouseDecision } from "@/hooks/auth";
import { useOrderActionMutation, useOrderReasonMutation } from "@/hooks/mutations";
import { usePurchaseOrderQuery } from "@/hooks/queries";
import type { InventoryItemDto, PurchaseOrderDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import DraftOrderModal from "./DraftOrderModal";
import OrderDetailModal from "./OrderDetailModal";
import ReasonModal from "./ReasonModal";
import ReceiveGoodsModal from "./ReceiveGoodsModal";

interface WarehouseOrderModalProps {
  orderId: string;
  items: InventoryItemDto[];
  canManage: boolean;
  notify: Notify;
  onClose: () => void;
}

type SubModal = "edit" | "receive" | "cancel" | null;

const EDITABLE = new Set(["DRAFT", "REJECTED"]);
const CANCELLABLE = new Set(["DRAFT", "SUBMITTED", "REJECTED"]);
const AWAITING = new Set(["APPROVED", "PARTIALLY_RECEIVED"]);

/** Detail PO untuk gudang (tanpa harga): ubah & ajukan draft, terima barang, batalkan */
export default function WarehouseOrderModal({ orderId, items, canManage, notify, onClose }: WarehouseOrderModalProps) {
  const { canDecide, headNames } = useWarehouseDecision();
  const query = usePurchaseOrderQuery(orderId);
  const action = useOrderActionMutation();
  const reason = useOrderReasonMutation();
  const [sub, setSub] = useState<SubModal>(null);
  const order = query.data;

  const submit = (target: PurchaseOrderDto) =>
    action.mutate(
      { id: target.id, action: "submit" },
      {
        onSuccess: () => notify("success", `${target.poNumber} diajukan ke Finance`),
        onError: (error) => notify("warning", "PO gagal diajukan", error.message),
      },
    );

  const footer =
    order && canManage ? (
      <div className="flex w-full justify-between gap-2">
        <div>
          {CANCELLABLE.has(order.status) && (
            <Button variant="ghost" icon={XCircle} onClick={() => setSub("cancel")}>
              Batalkan PO
            </Button>
          )}
        </div>
        <div className="flex gap-2">
          {EDITABLE.has(order.status) && (
            <Button variant="outline" icon={Pencil} onClick={() => setSub("edit")}>
              Ubah
            </Button>
          )}
          {order.status === "DRAFT" && !canDecide && (
            <span className="self-center text-sm font-semibold text-amber-700">Menunggu {headNames} mengajukan ke Finance</span>
          )}
          {order.status === "DRAFT" && canDecide && (
            <Button variant="primary" icon={Send} isLoading={action.isPending} onClick={() => submit(order)}>
              Ajukan ke Finance
            </Button>
          )}
          {AWAITING.has(order.status) && (
            <Button variant="primary" icon={PackageCheck} onClick={() => setSub("receive")}>
              Terima barang
            </Button>
          )}
        </div>
      </div>
    ) : undefined;

  if (order && sub === "edit") {
    return (
      <DraftOrderModal
        items={items}
        order={order}
        initialLines={order.items.map((line) => ({
          itemId: line.item.id,
          quantity: line.quantity,
          tireIds: line.item.kind === "SERVICE" ? line.tires.map((tire) => tire.id) : undefined,
        }))}
        notify={notify}
        onClose={() => setSub(null)}
      />
    );
  }
  if (order && sub === "receive") {
    return <ReceiveGoodsModal order={order} notify={notify} onClose={() => setSub(null)} />;
  }

  return (
    <>
      <OrderDetailModal
        order={order}
        isLoading={query.isLoading}
        error={query.error}
        showPrices={false}
        footer={footer}
        onClose={onClose}
      />
      {order && (
        <ReasonModal
          isOpen={sub === "cancel"}
          title={`Batalkan ${order.poNumber}?`}
          placeholder="mis. Sudah dibeli lewat PO lain"
          confirmLabel="Batalkan PO"
          isPending={reason.isPending}
          onClose={() => setSub(null)}
          onConfirm={(text) =>
            reason.mutate(
              { id: order.id, action: "cancel", reason: text },
              {
                onSuccess: () => {
                  notify("success", `${order.poNumber} dibatalkan`);
                  setSub(null);
                },
                onError: (error) => notify("warning", "PO gagal dibatalkan", error.message),
              },
            )
          }
        />
      )}
    </>
  );
}
