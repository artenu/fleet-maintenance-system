// src/components/purchasing/RequestInboxPanel.tsx
import { useMemo, useState } from "react";
import { ShoppingCart, XCircle } from "lucide-react";
import { Button, DataStatus, FilterChips, SearchInput, type FilterChipItem } from "@/components/common";
import { PurchaseRequestDetailModal, PurchaseRequestTable, ReasonModal } from "@/components/sparepart";
import { usePermissions } from "@/hooks/auth";
import { useRequestReasonMutation } from "@/hooks/mutations";
import { useInventoryItemsQuery, usePurchaseRequestQuery, usePurchaseRequestsQuery } from "@/hooks/queries";
import type { PurchaseRequestDto } from "@/types/apiDtos";
import type { Notify, RequestFilter } from "@/types/SparepartView";
import { filterRequests, isRequestInPurchasing, requestMatches } from "@/utils/sparepart";
import OrderFromRequestModal from "./OrderFromRequestModal";

const REQUEST_CHIPS: Array<{ id: RequestFilter; label: string; dot?: string }> = [
  { id: "OPEN", label: "Perlu diproses", dot: "bg-blue-500" },
  { id: "ORDERED", label: "Sudah di-PO" },
  { id: "REJECTED", label: "Ditolak" },
  { id: "CANCELLED", label: "Dibatalkan" },
  { id: "ALL", label: "Semua" },
];

/** Paling mendesak dulu: tanggal dibutuhkan terdekat */
const byNeededDate = (a: PurchaseRequestDto, b: PurchaseRequestDto): number => a.neededDate.localeCompare(b.neededDate);

interface RequestDetailProps {
  requestId: string;
  canManage: boolean;
  notify: Notify;
  onOrder: (request: PurchaseRequestDto) => void;
  onClose: () => void;
}

/** Detail permintaan untuk Purchasing: buat PO atau tolak dengan alasan */
function RequestDetail({ requestId, canManage, notify, onOrder, onClose }: RequestDetailProps) {
  const query = usePurchaseRequestQuery(requestId);
  const reject = useRequestReasonMutation();
  const [isRejecting, setIsRejecting] = useState(false);
  const request = query.data;

  const footer =
    request && canManage && isRequestInPurchasing(request.status) ? (
      <div className="flex w-full justify-between gap-2">
        <div>
          {request.status === "SUBMITTED" && (
            <Button variant="ghost" icon={XCircle} onClick={() => setIsRejecting(true)}>
              Tolak permintaan
            </Button>
          )}
        </div>
        <Button variant="primary" icon={ShoppingCart} onClick={() => onOrder(request)}>
          {request.status === "PARTIALLY_ORDERED" ? "Lanjutkan PO" : "Buat PO"}
        </Button>
      </div>
    ) : undefined;

  return (
    <>
      <PurchaseRequestDetailModal request={request} isLoading={query.isLoading} error={query.error} footer={footer} onClose={onClose} />
      {request && (
        <ReasonModal
          isOpen={isRejecting}
          title={`Tolak ${request.requestNumber}?`}
          description="Gudang bisa memperbaiki lalu mengirim ulang."
          placeholder="mis. Stok oli masih cukup sampai bulan depan"
          confirmLabel="Tolak permintaan"
          isPending={reject.isPending}
          onClose={() => setIsRejecting(false)}
          onConfirm={(text) =>
            reject.mutate(
              { id: request.id, action: "reject", reason: text },
              {
                onSuccess: () => {
                  notify("success", `${request.requestNumber} ditolak`, "Gudang mendapat alasan penolakan.");
                  setIsRejecting(false);
                },
                onError: (error) => notify("warning", "Permintaan gagal ditolak", error.message),
              },
            )
          }
        />
      )}
    </>
  );
}

/** Tab Permintaan gudang di Pembelian: kotak masuk Purchasing sebelum membuat PO */
export default function RequestInboxPanel({ notify }: { notify: Notify }) {
  const { canManagePurchasing } = usePermissions();
  const requestsQuery = usePurchaseRequestsQuery();
  const items = useInventoryItemsQuery();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<RequestFilter>("OPEN");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [orderFromId, setOrderFromId] = useState<string | null>(null);

  const requests = useMemo(() => [...(requestsQuery.data ?? [])].sort(byNeededDate), [requestsQuery.data]);
  const openRequests = useMemo(() => requests.filter((request) => isRequestInPurchasing(request.status)), [requests]);
  const visible = useMemo(() => filterRequests(requests, search, filter), [requests, search, filter]);
  const chips: FilterChipItem<RequestFilter>[] = REQUEST_CHIPS.map((chip) => ({
    id: chip.id,
    label: chip.label,
    count: requests.filter((request) => requestMatches(request, chip.id)).length,
    dotClassName: chip.dot,
  }));

  const startOrder = (request: PurchaseRequestDto) => {
    setSelectedId(null);
    setOrderFromId(request.id);
  };

  return (
    <>
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Cari No. permintaan, barang, keperluan, atau No. PO…"
        className="max-w-[420px]"
      />
      <DataStatus isLoading={requestsQuery.isLoading} error={requestsQuery.error} onRetry={() => void requestsQuery.refetch()} />
      {requestsQuery.data && (
        <>
          <FilterChips items={chips} activeId={filter} onChange={setFilter} />
          <PurchaseRequestTable
            requests={visible}
            onSelect={(request) => setSelectedId(request.id)}
            onOrder={canManagePurchasing ? startOrder : undefined}
          />
        </>
      )}
      {selectedId && (
        <RequestDetail
          key={selectedId}
          requestId={selectedId}
          canManage={canManagePurchasing}
          notify={notify}
          onOrder={startOrder}
          onClose={() => setSelectedId(null)}
        />
      )}
      {orderFromId && (
        <OrderFromRequestModal
          requests={openRequests}
          initialRequestId={orderFromId}
          items={items.data ?? []}
          notify={notify}
          onClose={() => setOrderFromId(null)}
        />
      )}
    </>
  );
}
