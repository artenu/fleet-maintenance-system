// src/components/tireInventory/TireActionDialogs.tsx
import { TireDetailModal } from "@/components/tireDetail";
import { TireDisposalModal } from "@/components/tireLifecycle";
import type { TireActionDialogsState } from "@/hooks/inventory";
import type { Notify } from "@/types/SparepartView";
import type { TireDisposalPayload } from "@/types/TireLifecycleView";
import TireSaleRequestModal from "./TireSaleRequestModal";

interface TireActionDialogsProps {
  dialogs: TireActionDialogsState;
  canViewFinancials: boolean;
  onDisposeTire: (payload: TireDisposalPayload) => void;
  notify: Notify;
}

/** Modal yang dibuka dari baris tabel: riwayat ban, ajukan jual, status akhir */
export default function TireActionDialogs({
  dialogs,
  canViewFinancials,
  onDisposeTire,
  notify,
}: TireActionDialogsProps) {
  const { dialog, record, actions, close } = dialogs;
  const { onSetFinalStatus } = actions;

  return (
    <>
      <TireDetailModal
        key={record?.tireId ?? "none"}
        record={dialog === "DETAIL" ? record : null}
        onClose={close}
        canViewFinancials={canViewFinancials}
        onSetFinalStatus={
          onSetFinalStatus
            ? (target) => onSetFinalStatus(target.tireId)
            : undefined
        }
      />
      {dialog === "FINAL_STATUS" && record && (
        <TireDisposalModal
          isOpen
          onClose={close}
          record={record}
          canViewFinancials={canViewFinancials}
          onConfirmDisposal={onDisposeTire}
        />
      )}
      {dialog === "SALE" && record && (
        <TireSaleRequestModal
          tire={record.sourceTire}
          notify={notify}
          onClose={close}
        />
      )}
    </>
  );
}
