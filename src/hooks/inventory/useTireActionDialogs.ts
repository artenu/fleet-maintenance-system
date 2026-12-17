// src/hooks/inventory/useTireActionDialogs.ts
import { useMemo, useState } from "react";
import { usePermissions } from "@/hooks/auth";
import type { TireRowActions } from "@/types/TireInventoryView";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";

type TireDialog = "DETAIL" | "SALE" | "FINAL_STATUS";

interface UseTireActionDialogsProps {
  recordById: Map<string, TireLifecycleRecord>;
  /** Pengajuan jual hanya ada di data BE */
  isApi: boolean;
  onReturnFromRetread?: (tireId: string) => void;
}

export interface TireActionDialogsState {
  dialog: TireDialog | null;
  record: TireLifecycleRecord | null;
  actions: TireRowActions;
  close: () => void;
}

/** Modal mana yang terbuka untuk ban mana, dan aksi yang boleh dilakukan role ini */
export function useTireActionDialogs({
  recordById,
  isApi,
  onReturnFromRetread,
}: UseTireActionDialogsProps): TireActionDialogsState {
  const { canRequestTireSale, canDisposeTire, canCompleteRetread } =
    usePermissions();
  const [target, setTarget] = useState<{
    dialog: TireDialog;
    tireId: string;
  } | null>(null);

  const actions = useMemo<TireRowActions>(() => {
    const open = (dialog: TireDialog) => (tireId: string) =>
      setTarget({ dialog, tireId });
    return {
      onOpenDetail: open("DETAIL"),
      onRequestSale: isApi && canRequestTireSale ? open("SALE") : undefined,
      onSetFinalStatus: canDisposeTire ? open("FINAL_STATUS") : undefined,
      onFinishRetread: canCompleteRetread ? onReturnFromRetread : undefined,
    };
  }, [
    isApi,
    canRequestTireSale,
    canDisposeTire,
    canCompleteRetread,
    onReturnFromRetread,
  ]);

  return {
    dialog: target?.dialog ?? null,
    record: target ? (recordById.get(target.tireId) ?? null) : null,
    actions,
    close: () => setTarget(null),
  };
}
