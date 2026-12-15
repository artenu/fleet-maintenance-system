// src/components/sparepart/IssueStockModal.tsx
import { useMemo, useState, type FormEvent } from "react";
import { Button, Modal } from "@/components/common";
import { NumberInput, Select, TextArea } from "@/components/forms";
import { useIssueStockMutation } from "@/hooks/mutations";
import { useFleetServiceQuery, useServicePlansQuery } from "@/hooks/queries";
import type { InventoryItemDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { formatQty, getUnitServiceJobs } from "@/utils/sparepart";

interface IssueStockModalProps {
  items: InventoryItemDto[];
  initialItemId?: string;
  notify: Notify;
  onClose: () => void;
}

interface UnitOption {
  value: string;
  label: string;
  kind: "TRACTOR_HEAD" | "CHASSIS";
}

/** Barang keluar untuk satu truk / sasis; opsional menyelesaikan satu pekerjaan servis */
export default function IssueStockModal({
  items,
  initialItemId,
  notify,
  onClose,
}: IssueStockModalProps) {
  const fleet = useFleetServiceQuery();
  const plans = useServicePlansQuery();
  const issue = useIssueStockMutation();
  const [itemId, setItemId] = useState(initialItemId ?? "");
  const [unitValue, setUnitValue] = useState("");
  const [planId, setPlanId] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [odometerKm, setOdometerKm] = useState<number | null>(null);
  const [notes, setNotes] = useState("");

  const item = items.find((i) => i.id === itemId) ?? null;
  const units = useMemo<UnitOption[]>(
    () =>
      (fleet.data ?? []).flatMap((rig) => [
        {
          value: rig.vehicle.id,
          label: `${rig.vehicle.unitCode} · ${rig.vehicle.plateNumber}`,
          kind: "TRACTOR_HEAD" as const,
        },
        ...(rig.chassis
          ? [
              {
                value: rig.chassis.id,
                label: `${rig.chassis.chassisCode} (sasis, digandeng ${rig.vehicle.unitCode})`,
                kind: "CHASSIS" as const,
              },
            ]
          : []),
      ]),
    [fleet.data],
  );
  const unit = units.find((u) => u.value === unitValue) ?? null;
  const jobOptions = getUnitServiceJobs(
    unitValue,
    fleet.data ?? [],
    (fleet.data ?? []).flatMap((rig) => (rig.chassis ? [rig.chassis] : [])),
    plans.data ?? [],
  ).filter((plan) => plan.item.id === itemId);
  const after = item ? item.stockQuantity - quantity : 0;
  const isValid = Boolean(item && unit && quantity > 0 && after >= 0);

  const chooseJob = (id: string) => {
    setPlanId(id);
    const plan = jobOptions.find((p) => p.id === id);
    if (plan) {
      setQuantity(plan.standardQuantity);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!item || !unit || !isValid) {
      return;
    }
    issue.mutate(
      {
        itemId: item.id,
        payload: {
          quantity,
          vehicleId: unit.kind === "TRACTOR_HEAD" ? unit.value : undefined,
          chassisId: unit.kind === "CHASSIS" ? unit.value : undefined,
          servicePlanId: planId || undefined,
          odometerKm: unit.kind === "TRACTOR_HEAD" && odometerKm ? odometerKm : undefined,
          notes: notes || undefined,
        },
      },
      {
        onSuccess: () => {
          notify("success", `${formatQty(quantity, item.unit)} ${item.name} keluar untuk ${unit.label.split(" ")[0]}`);
          onClose();
        },
        onError: (error) => notify("warning", "Barang keluar gagal dicatat", error.message),
      },
    );
  };

  return (
    <Modal isOpen onClose={onClose} title="Barang keluar" description="Untuk satu truk atau sasis. Stok berkurang saat disimpan." size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label="Barang"
          isSearchable
          placeholder="Pilih barang"
          options={items.map((i) => ({
            value: i.id,
            label: i.name,
            subLabel: `Stok ${formatQty(i.stockQuantity, i.unit)}`,
          }))}
          value={itemId}
          onChange={(e) => {
            setItemId(e.target.value);
            setPlanId("");
          }}
        />
        <Select
          label="Untuk unit"
          isSearchable
          placeholder="Pilih truk atau sasis"
          options={units}
          value={unitValue}
          onChange={(e) => {
            setUnitValue(e.target.value);
            setPlanId("");
          }}
        />
        {jobOptions.length > 0 && (
          <Select
            label="Pekerjaan servis (opsional)"
            subLabel="Jika dipilih, jadwal servis berikutnya dihitung ulang"
            options={[{ value: "", label: "Bukan servis berkala" }, ...jobOptions.map((p) => ({ value: p.id, label: p.name }))]}
            value={planId}
            onChange={(e) => chooseJob(e.target.value)}
          />
        )}
        <div className="grid grid-cols-2 gap-3">
          <NumberInput
            label="Jumlah"
            suffixText={item ? formatQty(0, item.unit).replace(/^0 /, "") : undefined}
            allowDecimals
            value={quantity}
            onChange={setQuantity}
            error={item && after < 0 ? "Melebihi stok" : undefined}
            required
          />
          {unit?.kind === "TRACTOR_HEAD" && (
            <NumberInput label="Odometer (opsional)" suffixText="KM" value={odometerKm} onChange={setOdometerKm} />
          )}
        </div>
        <TextArea label="Catatan (opsional)" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        {item && (
          <div className="rounded-xl border border-blue-200 bg-blue-50/80 p-3 text-sm text-blue-900">
            Stok {item.name}: <strong>{formatQty(item.stockQuantity, item.unit)}</strong> →{" "}
            <strong>{formatQty(Math.max(after, 0), item.unit)}</strong> setelah disimpan.
          </div>
        )}
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" type="submit" isLoading={issue.isPending} disabled={!isValid}>
            Simpan barang keluar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
