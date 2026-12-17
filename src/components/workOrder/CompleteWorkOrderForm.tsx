// src/components/workOrder/CompleteWorkOrderForm.tsx
import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/common";
import { NumberInput, TextArea } from "@/components/forms";
import { useCompleteWorkOrderMutation } from "@/hooks/mutations";
import type { WorkOrderDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { formatQty } from "@/utils/sparepart";

interface CompleteWorkOrderFormProps {
  order: WorkOrderDto;
  notify: Notify;
  onDone: () => void;
  onCancel: () => void;
}

/** Tutup SPK: stok dipotong, jadwal servis dihitung ulang, unit siap dipakai */
export default function CompleteWorkOrderForm({
  order,
  notify,
  onDone,
  onCancel,
}: CompleteWorkOrderFormProps) {
  const complete = useCompleteWorkOrderMutation();
  const [workDone, setWorkDone] = useState("");
  const [odometerKm, setOdometerKm] = useState(0);
  const isTruck = order.unit.kind === "TRACTOR_HEAD";

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    complete.mutate(
      {
        id: order.id,
        payload: {
          workDone: workDone.trim(),
          odometerKm: isTruck && odometerKm > 0 ? odometerKm : undefined,
        },
      },
      {
        onSuccess: () => {
          notify(
            "success",
            `${order.workOrderNumber} selesai`,
            `${order.unit.code} siap dipakai lagi.`,
          );
          onDone();
        },
        onError: (error) =>
          notify("warning", "SPK belum bisa diselesaikan", error.message),
      },
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-slate-200 p-4">
      <TextArea
        label="Pekerjaan yang dilakukan"
        rows={3}
        maxLength={2000}
        placeholder="mis. Ganti kampas rem belakang, stel ulang"
        value={workDone}
        onChange={(e) => setWorkDone(e.target.value)}
        required
      />
      {isTruck && (
        <NumberInput
          label="Odometer sekarang (opsional)"
          suffixText="KM"
          helperText="Dipakai untuk menghitung jadwal servis berikutnya"
          value={odometerKm}
          onChange={setOdometerKm}
        />
      )}
      {order.items.length > 0 && (
        <p className="text-sm text-slate-700">
          Stok yang akan dipotong:{" "}
          {order.items
            .map(
              (line) =>
                `${line.item.name} ${formatQty(line.quantity, line.item.unit)}`,
            )
            .join(", ")}
          .
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="outline" type="button" onClick={onCancel}>
          Kembali
        </Button>
        <Button
          variant="success"
          type="submit"
          isLoading={complete.isPending}
          disabled={!workDone.trim()}>
          Selesaikan SPK
        </Button>
      </div>
    </form>
  );
}
