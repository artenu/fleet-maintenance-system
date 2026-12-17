// src/components/vehicleInspection/batteryCheck/BatteryItemCard.tsx
import { Zap } from "lucide-react";
import { Badge, SegmentedControl } from "@/components/common";
import { FormInput } from "@/components/forms";
import { COMPONENT_CONDITION_OPTIONS } from "@/constants/vehicleInspection";
import type { BatterySlotData } from "@/types/VehicleInspection";

export type SingleBatteryData = BatterySlotData;

export interface BatteryItemCardProps {
  batteryKey: "battery1" | "battery2";
  title: string;
  slotLabel: string;
  data: SingleBatteryData;
  serialPlaceholder: string;
  notesPlaceholder: string;
  onChange: (
    key: "battery1" | "battery2",
    patch: Partial<SingleBatteryData>,
  ) => void;
}

/**
 * Sub-komponen formulir pengecekan individual unit aki (Aki 1 / Aki 2)
 */
export default function BatteryItemCard({
  batteryKey,
  title,
  slotLabel,
  data,
  serialPlaceholder,
  notesPlaceholder,
  onChange,
}: BatteryItemCardProps) {
  const isGood = data.condition === "B";
  const isDefect = data.condition !== null && !isGood;
  // aki yang hilang tidak punya nomor seri untuk dicatat
  const isSerialRequired = data.condition !== "H";

  return (
    <div
      className={`p-4 rounded-xl border transition-all ${
        isDefect
          ? "bg-rose-50/50 border-rose-200"
          : "bg-white border-slate-200"
      }`}>
      {/* Header Kartu Aki */}
      <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
        <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
          <Zap size={14} className="text-amber-500" />
          {title}
        </span>
        <Badge
          variant={isDefect ? "danger" : isGood ? "success" : "neutral"}
          className="text-[10px]">
          {isDefect ? "Ada Kendala" : isGood ? "Normal" : "Belum diisi"}
        </Badge>
      </div>

      <div className="space-y-3">
        {/* Input Merk */}
        <FormInput
          label={`Merk ${slotLabel}`}
          value={data.brand}
          onChange={(e) => {
            onChange(batteryKey, { brand: e.target.value });
          }}
          placeholder="cth: GS Astra Hybrid / Yuasa"
        />

        {/* Input Nomor Seri / Barcode Anti-Tukar */}
        <FormInput
          label={`Nomor Seri / Barcode ${slotLabel}`}
          value={data.serialNumber}
          onChange={(e) => {
            onChange(batteryKey, { serialNumber: e.target.value });
          }}
          placeholder={serialPlaceholder}
          required={isSerialRequired}
        />

        {/* Tombol Opsi Kondisi Fisik */}
        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
            Kondisi Fisik {slotLabel} <span className="text-red-500">*</span>
          </label>
          <SegmentedControl
            options={COMPONENT_CONDITION_OPTIONS}
            value={data.condition}
            onChange={(condition) => onChange(batteryKey, { condition })}
            size="sm"
            isFullWidth
            ariaLabel={`Kondisi fisik ${slotLabel}`}
          />
        </div>

        {/* Input Catatan Spesifik Aki */}
        <FormInput
          label={`Catatan ${slotLabel}`}
          value={data.notes}
          onChange={(e) => {
            onChange(batteryKey, { notes: e.target.value });
          }}
          placeholder={notesPlaceholder}
        />
      </div>
    </div>
  );
}
