// src/components/workOrder/WorkOrderFormModal.tsx
import { useMemo, useState, type SubmitEvent } from "react";
import { Button, Modal } from "@/components/common";
import { FormInput, Select, TextArea } from "@/components/forms";
import {
  useCreateWorkOrderMutation,
  useUpdateWorkOrderMutation,
} from "@/hooks/mutations";
import {
  useAllChassisQuery,
  useFleetServiceQuery,
  useInventoryItemsQuery,
  useServicePlansQuery,
} from "@/hooks/queries";
import { isStaleDataError, type ApiError } from "@/lib/api-client";
import type { WorkOrderDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import type { WorkOrderFormValues } from "@/types/WorkOrdersView";
import {
  EMPTY_WORK_ORDER,
  isFormValid,
  toCreatePayload,
  toItemInputs,
  toWorkOrderForm,
  toWorkshopUnits,
} from "@/utils/workOrder";
import { getUnitServiceJobs } from "@/utils/sparepart";
import PartLinesInput from "./PartLinesInput";

interface WorkOrderFormModalProps {
  /** null = buat SPK baru */
  order: WorkOrderDto | null;
  notify: Notify;
  onClose: () => void;
}

/** Buat SPK (unit masuk bengkel) atau ubah SPK yang masih dikerjakan */
export default function WorkOrderFormModal({
  order,
  notify,
  onClose,
}: WorkOrderFormModalProps) {
  const [form, setForm] = useState<WorkOrderFormValues>(() =>
    order ? toWorkOrderForm(order) : EMPTY_WORK_ORDER,
  );
  const rigs = useFleetServiceQuery();
  const chassis = useAllChassisQuery();
  const inventory = useInventoryItemsQuery();
  const plans = useServicePlansQuery();
  const create = useCreateWorkOrderMutation();
  const update = useUpdateWorkOrderMutation();

  const units = useMemo(
    () => toWorkshopUnits(rigs.data ?? [], chassis.data ?? []),
    [rigs.data, chassis.data],
  );
  const parts = useMemo(
    () => (inventory.data ?? []).filter((item) => item.kind === "PART"),
    [inventory.data],
  );
  const unit = units.find((option) => option.value === form.unitId);
  const jobs = getUnitServiceJobs(
    form.unitId,
    rigs.data ?? [],
    chassis.data ?? [],
    plans.data ?? [],
  );

  const patch = (values: Partial<WorkOrderFormValues>) =>
    setForm((prev) => ({ ...prev, ...values }));

  const onError = (error: ApiError) => {
    notify("warning", "SPK gagal disimpan", error.message);
    if (isStaleDataError(error)) {
      onClose();
    }
  };

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    if (!isFormValid(form)) {
      return;
    }
    if (order) {
      update.mutate(
        {
          id: order.id,
          payload: {
            complaint: form.complaint.trim(),
            mechanicName: form.mechanicName.trim(),
            items: toItemInputs(form.lines),
            expectedUpdatedAt: order.updatedAt,
          },
        },
        {
          onSuccess: () => {
            notify("success", `${order.workOrderNumber} diperbarui`);
            onClose();
          },
          onError,
        },
      );
      return;
    }
    if (unit) {
      create.mutate(toCreatePayload(form, unit), {
        onSuccess: (created) => {
          notify(
            "success",
            `${created.workOrderNumber} dibuat`,
            `${created.unit.code} sekarang berstatus di bengkel.`,
          );
          onClose();
        },
        onError,
      });
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      closeOnOverlayClick={false}
      title={order ? `Ubah ${order.workOrderNumber}` : "Buat SPK"}
      description={
        order
          ? `${order.unit.code} sedang di bengkel`
          : "Unit langsung berstatus di bengkel sampai SPK selesai."
      }
      size="2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        {!order && (
          <Select
            label="Unit"
            placeholder="Pilih truk atau sasis"
            options={units}
            value={form.unitId}
            onChange={(e) =>
              patch({
                unitId: e.target.value,
                lines: form.lines.map((line) => ({
                  ...line,
                  servicePlanId: "",
                })),
              })
            }
            required
          />
        )}
        <TextArea
          label="Keluhan / pekerjaan"
          rows={3}
          maxLength={1000}
          placeholder="mis. Rem belakang kiri bunyi, kampas tipis"
          value={form.complaint}
          onChange={(e) => patch({ complaint: e.target.value })}
          required
        />
        <FormInput
          label="Mekanik yang mengerjakan (opsional)"
          maxLength={120}
          value={form.mechanicName}
          onChange={(e) => patch({ mechanicName: e.target.value })}
        />
        <PartLinesInput
          lines={form.lines}
          items={parts}
          plans={jobs}
          onChange={(lines) => patch({ lines })}
        />
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          <Button
            variant="primary"
            type="submit"
            isLoading={create.isPending || update.isPending}
            disabled={!isFormValid(form)}>
            {order ? "Simpan perubahan" : "Buat SPK"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
