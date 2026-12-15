// src/components/digitalTwin/rotation/SourceDestinationPicker.tsx
import { Button } from "@/components/common";
import { SOURCE_DESTINATION_OPTIONS } from "@/constants/digitalTwin";
import { usePermissions } from "@/hooks/auth";
import type { SourceDestinationPickerProps } from "@/types/DigitalTwinView/DigitalTwinViewTypes";

/**
 * Tujuan ban yang dilepas: gudang, vulkanisir, atau afkir (afkir hanya Kepala)
 */
export default function SourceDestinationPicker({
  tireSerialNumber,
  value,
  onChange,
}: SourceDestinationPickerProps) {
  const { canAfkirTire } = usePermissions();
  const options = SOURCE_DESTINATION_OPTIONS.filter(
    (option) => option.id !== "AFKIR" || canAfkirTire,
  );

  return (
    <div>
      <span className="block font-bold text-slate-800 text-xs mb-1.5">
        Tujuan Ban Lama ({tireSerialNumber}):
      </span>
      <div className="flex gap-2">
        {options.map((option) => (
          <Button
            key={option.id}
            type="button"
            variant={value === option.id ? "primary" : "outline"}
            size="sm"
            onClick={() => onChange(option.id)}
            className="flex-1">
            {option.label}
          </Button>
        ))}
      </div>
      {value === "VULKANISIR" && (
        <p className="mt-1.5 text-[11px] text-slate-600">
          Ban menunggu di pool dan bisa dipilih di PO vulkanisir (Stok &amp;
          Gudang Ban ➔ PO ban). Ban dikirim setelah PO disetujui.
        </p>
      )}
    </div>
  );
}
