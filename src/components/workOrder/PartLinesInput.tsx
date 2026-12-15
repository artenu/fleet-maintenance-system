// src/components/workOrder/PartLinesInput.tsx
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/common";
import { NumberInput, Select } from "@/components/forms";
import type { InventoryItemDto, ServicePlanDto } from "@/types/apiDtos";
import type { PartLine } from "@/types/WorkOrdersView";
import { UNIT_LABELS, formatQty } from "@/utils/sparepart";
import { createPartLine } from "@/utils/workOrder";

interface PartLinesInputProps {
  lines: PartLine[];
  items: InventoryItemDto[];
  /** Pekerjaan servis berkala yang berlaku untuk unit terpilih */
  plans: ServicePlanDto[];
  onChange: (lines: PartLine[]) => void;
}

interface PartLineRowProps extends Omit<
  PartLinesInputProps,
  "lines" | "onChange"
> {
  line: PartLine;
  onPatch: (patch: Partial<PartLine>) => void;
  onRemove: () => void;
}

function PartLineRow({
  line,
  items,
  plans,
  onPatch,
  onRemove,
}: PartLineRowProps) {
  const item = items.find((option) => option.id === line.itemId);
  const jobs = plans.filter((plan) => plan.item.id === line.itemId);
  const isShort = Boolean(item && line.quantity > item.stockQuantity);

  const chooseJob = (planId: string) => {
    const plan = jobs.find((job) => job.id === planId);
    onPatch({
      servicePlanId: planId,
      ...(plan ? { quantity: plan.standardQuantity } : {}),
    });
  };

  return (
    <li className="space-y-3 rounded-xl border border-slate-200 p-3">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <Select
            placeholder="Pilih sparepart"
            options={items.map((option) => ({
              value: option.id,
              label: option.name,
              subLabel: `Stok ${formatQty(option.stockQuantity, option.unit)}`,
            }))}
            value={line.itemId}
            onChange={(e) =>
              onPatch({ itemId: e.target.value, servicePlanId: "" })
            }
          />
        </div>
        <div className="w-36">
          <NumberInput
            value={line.quantity}
            onChange={(quantity) => onPatch({ quantity })}
            allowDecimals
            suffixText={item ? UNIT_LABELS[item.unit] : undefined}
            aria-label="Jumlah"
          />
        </div>
        <Button
          variant="ghost"
          icon={Trash2}
          onClick={onRemove}
          type="button"
          aria-label="Hapus sparepart"
          className="mt-1"
        />
      </div>
      {jobs.length > 0 && (
        <Select
          subLabel="Servis berkala (opsional)"
          label="Pekerjaan"
          options={[
            { value: "", label: "Bukan servis berkala" },
            ...jobs.map((job) => ({ value: job.id, label: job.name })),
          ]}
          value={line.servicePlanId}
          onChange={(e) => chooseJob(e.target.value)}
        />
      )}
      {isShort && item && (
        <p className="text-xs font-semibold text-amber-700">
          Stok hanya {formatQty(item.stockQuantity, item.unit)}. SPK tetap bisa
          dibuat, tapi baru bisa diselesaikan setelah stok cukup.
        </p>
      )}
    </li>
  );
}

/** Sparepart yang dipakai di SPK; stok dipotong saat SPK selesai */
export default function PartLinesInput({
  lines,
  onChange,
  ...options
}: PartLinesInputProps) {
  return (
    <section className="space-y-2">
      <span className="block text-xs font-bold text-slate-700">
        Sparepart (opsional)
      </span>
      {lines.length > 0 && (
        <ul className="space-y-2">
          {lines.map((line) => (
            <PartLineRow
              key={line.key}
              {...options}
              line={line}
              onPatch={(patch) =>
                onChange(
                  lines.map((current) =>
                    current.key === line.key
                      ? { ...current, ...patch }
                      : current,
                  ),
                )
              }
              onRemove={() =>
                onChange(lines.filter((current) => current.key !== line.key))
              }
            />
          ))}
        </ul>
      )}
      <Button
        variant="outline"
        type="button"
        icon={Plus}
        onClick={() => onChange([...lines, createPartLine()])}>
        Tambah sparepart
      </Button>
      <p className="text-xs text-slate-500">
        Sparepart di SPK tidak perlu dicatat lagi sebagai Barang keluar. Ganti
        ban lewat Digital Twin.
      </p>
    </section>
  );
}
