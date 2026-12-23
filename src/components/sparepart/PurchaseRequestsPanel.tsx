// src/components/sparepart/PurchaseRequestsPanel.tsx
import { useMemo, useState } from "react";
import { ClipboardList } from "lucide-react";
import { Button, DataStatus, FilterChips, SearchInput, type FilterChipItem } from "@/components/common";
import { usePermissions } from "@/hooks/auth";
import { usePurchaseGroup } from "@/hooks/sparepart";
import type { ItemGroup, Notify, RequestFilter } from "@/types/SparepartView";
import { filterRequests, requestMatches } from "@/utils/sparepart";
import PurchaseRequestModal from "./PurchaseRequestModal";
import PurchaseRequestTable from "./PurchaseRequestTable";
import WarehouseRequestModal from "./WarehouseRequestModal";

interface PurchaseRequestsPanelProps {
  group: ItemGroup;
  notify: Notify;
}

const REQUEST_CHIPS: Array<{ id: RequestFilter; label: string; dot?: string }> = [
  { id: "ALL", label: "Semua" },
  { id: "DRAFT", label: "Draft" },
  { id: "OPEN", label: "Di Purchasing" },
  { id: "REJECTED", label: "Ditolak", dot: "bg-red-500" },
  { id: "ORDERED", label: "Sudah di-PO" },
  { id: "CANCELLED", label: "Dibatalkan" },
];

/** Tab Permintaan gudang: minta barang ke Purchasing, pantau sampai jadi PO */
export default function PurchaseRequestsPanel({ group, notify }: PurchaseRequestsPanelProps) {
  const { canManageSparepartStock: canManage } = usePermissions();
  const { items, requests, requestsQuery } = usePurchaseGroup(group);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<RequestFilter>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const visible = useMemo(() => filterRequests(requests, search, filter), [requests, search, filter]);
  const chips: FilterChipItem<RequestFilter>[] = REQUEST_CHIPS.map((chip) => ({
    id: chip.id,
    label: chip.label,
    count: requests.filter((request) => requestMatches(request, chip.id)).length,
    dotClassName: chip.dot,
  }));

  return (
    <>
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Cari No. permintaan, barang, keperluan, atau No. PO…"
        className="max-w-[420px]"
      />
      <DataStatus
        isLoading={requestsQuery.isLoading}
        error={requestsQuery.error}
        onRetry={() => void requestsQuery.refetch()}
      />
      {requestsQuery.data && (
        <>
          <div className="flex items-center justify-between gap-4">
            <FilterChips items={chips} activeId={filter} onChange={setFilter} />
            {canManage && (
              <Button variant="primary" icon={ClipboardList} className="shrink-0" onClick={() => setIsCreating(true)}>
                Permintaan baru
              </Button>
            )}
          </div>
          <PurchaseRequestTable requests={visible} onSelect={(request) => setSelectedId(request.id)} />
        </>
      )}
      {isCreating && (
        <PurchaseRequestModal group={group} items={items} initialLines={[]} notify={notify} onClose={() => setIsCreating(false)} />
      )}
      {selectedId && (
        <WarehouseRequestModal
          key={selectedId}
          requestId={selectedId}
          group={group}
          items={items}
          canManage={canManage}
          notify={notify}
          onClose={() => setSelectedId(null)}
        />
      )}
    </>
  );
}
