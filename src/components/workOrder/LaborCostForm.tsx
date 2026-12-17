// src/components/workOrder/LaborCostForm.tsx
import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/common";
import { NumberInput } from "@/components/forms";
import { useWorkOrderLaborCostMutation } from "@/hooks/mutations";
import type { WorkOrderDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";

interface LaborCostFormProps {
  order: WorkOrderDto;
  notify: Notify;
}

/** Finance: ongkos jasa / bengkel luar untuk satu SPK */
export default function LaborCostForm({ order, notify }: LaborCostFormProps) {
  const save = useWorkOrderLaborCostMutation();
  const [amount, setAmount] = useState(Number(order.laborCost ?? 0));

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    save.mutate(
      { id: order.id, laborCost: amount.toFixed(2) },
      {
        onSuccess: () =>
          notify("success", `Biaya jasa ${order.workOrderNumber} disimpan`),
        onError: (error) =>
          notify("warning", "Biaya jasa gagal disimpan", error.message),
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-3">
      <div className="w-56">
        <NumberInput
          label="Biaya jasa"
          prefixText="Rp"
          value={amount}
          onChange={setAmount}
        />
      </div>
      <Button
        variant="outline"
        type="submit"
        isLoading={save.isPending}
        disabled={amount === Number(order.laborCost ?? 0)}>
        Simpan biaya jasa
      </Button>
    </form>
  );
}
