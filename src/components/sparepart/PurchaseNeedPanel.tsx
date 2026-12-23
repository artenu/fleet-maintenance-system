// src/components/sparepart/PurchaseNeedPanel.tsx
import { useMemo, useState } from "react";
import { ClipboardList } from "lucide-react";
import { Button, DataStatus } from "@/components/common";
import { usePermissions } from "@/hooks/auth";
import { usePurchaseGroup } from "@/hooks/sparepart";
import type { ItemGroup, Notify } from "@/types/SparepartView";
import type { RequestLine } from "@/utils/sparepart";
import PurchaseRequestModal from "./PurchaseRequestModal";
import SuggestionTable from "./SuggestionTable";

interface PurchaseNeedPanelProps {
  group: ItemGroup;
  notify: Notify;
}

const FORMULA: Record<ItemGroup, string> = {
  PART: "Usulan = (stok minimum − stok) + kebutuhan servis 30 hari − yang sudah dipesan, dibulatkan ke kemasan. Pilih barang lalu kirim permintaan ke Purchasing.",
  TIRE: "Usulan = (stok minimum − ban siap pakai di gudang) + ban terpasang yang perlu segera diganti − yang sudah dipesan. Pilih ban lalu kirim permintaan ke Purchasing.",
};

function toggled(current: Set<string>, id: string): Set<string> {
  const next = new Set(current);
  if (!next.delete(id)) {
    next.add(id);
  }
  return next;
}

/** Tab Perlu dibeli: usulan satu kelompok barang, pilih lalu jadikan permintaan ke Purchasing */
export default function PurchaseNeedPanel({ group, notify }: PurchaseNeedPanelProps) {
  const { canManageSparepartStock } = usePermissions();
  const { items, needRows, suggestionsQuery } = usePurchaseGroup(group);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [isDrafting, setIsDrafting] = useState(false);

  const pickedRows = useMemo(() => needRows.filter((row) => picked.has(row.item.id)), [needRows, picked]);
  const requestLines: RequestLine[] = pickedRows.map((row) => ({ itemId: row.item.id, quantity: row.suggestedQuantity }));

  const closeDraft = () => {
    setIsDrafting(false);
    setPicked(new Set());
  };

  return (
    <>
      <DataStatus
        isLoading={suggestionsQuery.isLoading}
        error={suggestionsQuery.error}
        onRetry={() => void suggestionsQuery.refetch()}
      />
      {suggestionsQuery.data && (
        <>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-600">{FORMULA[group]}</p>
            {canManageSparepartStock && (
              <Button
                variant="primary"
                icon={ClipboardList}
                className="shrink-0"
                disabled={pickedRows.length === 0}
                onClick={() => setIsDrafting(true)}>
                Buat permintaan ({pickedRows.length})
              </Button>
            )}
          </div>
          <SuggestionTable
            rows={needRows}
            selected={picked}
            onToggle={(itemId) => setPicked((prev) => toggled(prev, itemId))}
          />
        </>
      )}
      {isDrafting && (
        <PurchaseRequestModal
          group={group}
          items={items}
          initialLines={requestLines}
          notify={notify}
          onClose={closeDraft}
        />
      )}
    </>
  );
}
