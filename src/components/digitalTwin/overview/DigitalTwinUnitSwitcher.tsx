// src/components/digitalTwin/DigitalTwinUnitSwitcher.tsx
import { Truck } from "lucide-react";
import { Select } from "@/components/forms";
import type { DigitalTwinUnitSwitcherProps } from "@/types/DigitalTwinView/DigitalTwinViewTypes";

/**
 * Toolbar pemilih unit armada aktif untuk inspeksi Digital Twin
 */
export default function DigitalTwinUnitSwitcher({
  activeTruck,
  totalTrucks,
  truckOptions,
  onSelectTruck,
}: DigitalTwinUnitSwitcherProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-900 text-white shadow-2xs">
          <Truck size={18} />
        </div>
        <div>
          <p className="text-md font-extrabold text-slate-900">
            Pilih Unit Armada Inspeksi
          </p>
          <p className="text-[11px] text-slate-500">
            {totalTrucks} unit terdaftar • Aktif:{" "}
            <span className="font-bold text-slate-700">
              {activeTruck.unitCode} ({activeTruck.plateNumber})
            </span>
          </p>
        </div>
      </div>

      <div className="w-full sm:w-96">
        <Select
          value={activeTruck.id}
          onChange={(e) => onSelectTruck?.(e.target.value)}
          searchPlaceholder="Cari lambung / plat truk..."
          options={truckOptions}
        />
      </div>
    </div>
  );
}
