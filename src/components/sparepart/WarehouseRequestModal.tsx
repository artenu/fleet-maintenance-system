// src/components/sparepart/WarehouseRequestModal.tsx
import { useState } from "react";
import { Pencil, Send, XCircle } from "lucide-react";
import { Button } from "@/components/common";
import { useRequestReasonMutation, useSubmitRequestMutation } from "@/hooks/mutations";
import { usePurchaseRequestQuery } from "@/hooks/queries";
import type { InventoryItemDto } from "@/types/apiDtos";
import type { ItemGroup, Notify } from "@/types/SparepartView";
import { isRequestCancellable, isRequestEditable, toRequestLines } from "@/utils/sparepart";
import PurchaseRequestDetailModal from "./PurchaseRequestDetailModal";
import PurchaseRequestModal from "./PurchaseRequestModal";
import ReasonModal from "./ReasonModal";

interface WarehouseRequestModalProps {
  requestId: string;
  group: ItemGroup;
  items: InventoryItemDto[];
  canManage: boolean;
  notify: Notify;
  onClose: () => void;
}

type SubModal = "edit" | "cancel" | null;

/** Detail permintaan untuk gudang: ubah, kirim ke Purchasing, batalkan */
export default function WarehouseRequestModal({
  requestId,
  group,
  items,
  canManage,
  notify,
  onClose,
}: WarehouseRequestModalProps) {
  const query = usePurchaseRequestQuery(requestId);
  const send = useSubmitRequestMutation();
  const reason = useRequestReasonMutation();
  const [sub, setSub] = useState<SubModal>(null);
  const request = query.data;

  if (request && sub === "edit") {
    return (
      <PurchaseRequestModal
        group={group}
        items={items}
        request={request}
        initialLines={toRequestLines(request)}
        notify={notify}
        onClose={() => setSub(null)}
      />
    );
  }

  const footer =
    request && canManage ? (
      <div className="flex w-full justify-between gap-2">
        <div>
          {isRequestCancellable(request.status) && (
            <Button variant="ghost" icon={XCircle} onClick={() => setSub("cancel")}>
              Batalkan permintaan
            </Button>
          )}
        </div>
        <div className="flex gap-2">
          {isRequestEditable(request.status) && (
            <Button variant="outline" icon={Pencil} onClick={() => setSub("edit")}>
              {request.status === "REJECTED" ? "Perbaiki" : "Ubah"}
            </Button>
          )}
          {request.status === "DRAFT" && (
            <Button
              variant="primary"
              icon={Send}
              isLoading={send.isPending}
              onClick={() =>
                send.mutate(request.id, {
                  onSuccess: () => notify("success", `${request.requestNumber} dikirim ke Purchasing`),
                  onError: (error) => notify("warning", "Permintaan gagal dikirim", error.message),
                })
              }>
              Kirim ke Purchasing
            </Button>
          )}
        </div>
      </div>
    ) : undefined;

  return (
    <>
      <PurchaseRequestDetailModal
        request={request}
        isLoading={query.isLoading}
        error={query.error}
        footer={footer}
        onClose={onClose}
      />
      {request && (
        <ReasonModal
          isOpen={sub === "cancel"}
          title={`Batalkan ${request.requestNumber}?`}
          placeholder="mis. Barang sudah tidak dibutuhkan"
          confirmLabel="Batalkan permintaan"
          isPending={reason.isPending}
          onClose={() => setSub(null)}
          onConfirm={(text) =>
            reason.mutate(
              { id: request.id, action: "cancel", reason: text },
              {
                onSuccess: () => {
                  notify("success", `${request.requestNumber} dibatalkan`);
                  setSub(null);
                },
                onError: (error) => notify("warning", "Permintaan gagal dibatalkan", error.message),
              },
            )
          }
        />
      )}
    </>
  );
}
