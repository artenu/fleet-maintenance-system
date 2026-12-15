// src/components/workOrder/WorkOrderDetailModal.tsx
import { useState } from "react";
import { Button, Modal } from "@/components/common";
import { LabeledValue, ReasonModal, StatusBadge } from "@/components/sparepart";
import { usePermissions } from "@/hooks/auth";
import { useCancelWorkOrderMutation } from "@/hooks/mutations";
import type { WorkOrderDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { formatThousand } from "@/utils/formatters";
import { formatRupiah } from "@/utils/sparepart";
import { formatDateTime } from "@/utils/vehicleInspection";
import { WORK_ORDER_STATUS } from "@/utils/workOrder";
import CompleteWorkOrderForm from "./CompleteWorkOrderForm";
import LaborCostForm from "./LaborCostForm";
import WorkOrderPartsList from "./WorkOrderPartsList";

interface WorkOrderDetailModalProps {
  order: WorkOrderDto;
  notify: Notify;
  onEdit: () => void;
  onClose: () => void;
}

type Action = "complete" | "cancel" | null;

function CostSummary({ order }: { order: WorkOrderDto }) {
  return (
    <div className="grid grid-cols-3 gap-4 rounded-xl bg-slate-50 p-4">
      <LabeledValue label="Sparepart">
        {formatRupiah(order.partsCost)}
      </LabeledValue>
      <LabeledValue label="Jasa">{formatRupiah(order.laborCost)}</LabeledValue>
      <LabeledValue label="Total">{formatRupiah(order.totalCost)}</LabeledValue>
    </div>
  );
}

/** Detail SPK: ubah / selesaikan / batalkan (bengkel), biaya jasa (Finance) */
export default function WorkOrderDetailModal({
  order,
  notify,
  onEdit,
  onClose,
}: WorkOrderDetailModalProps) {
  const { canManageWorkOrders, canManagePurchasing, canViewFinancials } =
    usePermissions();
  const cancel = useCancelWorkOrderMutation();
  const [action, setAction] = useState<Action>(null);
  const canWork = order.status === "OPEN" && canManageWorkOrders;

  if (action === "cancel") {
    return (
      <ReasonModal
        isOpen
        title={`Batalkan ${order.workOrderNumber}`}
        description="Stok tidak berubah dan status unit kembali seperti sebelum SPK."
        placeholder="mis. Salah pilih unit"
        confirmLabel="Batalkan SPK"
        isPending={cancel.isPending}
        onClose={() => setAction(null)}
        onConfirm={(reason) =>
          cancel.mutate(
            { id: order.id, reason },
            {
              onSuccess: () => {
                notify("success", `${order.workOrderNumber} dibatalkan`);
                onClose();
              },
              onError: (error) =>
                notify("warning", "SPK gagal dibatalkan", error.message),
            },
          )
        }
      />
    );
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={order.workOrderNumber}
      description={[order.unit.code, order.unit.plateNumber]
        .filter(Boolean)
        .join(" · ")}
      size="2xl"
      footer={
        canWork &&
        action === null && (
          <>
            <Button variant="ghost" onClick={() => setAction("cancel")}>
              Batalkan SPK
            </Button>
            <Button variant="outline" onClick={onEdit}>
              Ubah SPK
            </Button>
            <Button variant="success" onClick={() => setAction("complete")}>
              Selesaikan SPK
            </Button>
          </>
        )
      }>
      <div className="space-y-5">
        <StatusBadge style={WORK_ORDER_STATUS[order.status]} />
        <div className="grid grid-cols-3 gap-4">
          <LabeledValue label="Dibuka">
            {formatDateTime(order.openedAt)}
          </LabeledValue>
          <LabeledValue label="Dibuka oleh">
            {order.openedByName ?? "-"}
          </LabeledValue>
          <LabeledValue label="Mekanik">
            {order.mechanicName || "-"}
          </LabeledValue>
          {order.completedAt && (
            <>
              <LabeledValue label="Selesai">
                {formatDateTime(order.completedAt)}
              </LabeledValue>
              <LabeledValue label="Diselesaikan oleh">
                {order.completedByName ?? "-"}
              </LabeledValue>
              <LabeledValue label="Odometer">
                {order.odometerKm
                  ? `${formatThousand(order.odometerKm)} KM`
                  : "-"}
              </LabeledValue>
            </>
          )}
        </div>
        <LabeledValue label="Keluhan">{order.complaint}</LabeledValue>
        {order.workDone && (
          <LabeledValue label="Pekerjaan">{order.workDone}</LabeledValue>
        )}
        {order.cancelReason && (
          <LabeledValue label="Alasan dibatalkan">
            {order.cancelReason} ({order.cancelledByName ?? "-"},{" "}
            {formatDateTime(order.cancelledAt)})
          </LabeledValue>
        )}
        <section className="space-y-2">
          <h4 className="text-sm font-extrabold text-slate-900">Sparepart</h4>
          <WorkOrderPartsList order={order} showCosts={canViewFinancials} />
        </section>
        {canViewFinancials && order.status === "COMPLETED" && (
          <CostSummary order={order} />
        )}
        {canManagePurchasing && order.status !== "CANCELLED" && (
          <LaborCostForm order={order} notify={notify} />
        )}
        {action === "complete" && (
          <CompleteWorkOrderForm
            order={order}
            notify={notify}
            onDone={onClose}
            onCancel={() => setAction(null)}
          />
        )}
      </div>
    </Modal>
  );
}
