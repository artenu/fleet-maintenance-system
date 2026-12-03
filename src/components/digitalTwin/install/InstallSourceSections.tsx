// src/components/digitalTwin/install/InstallSourceSections.tsx
import { AlertTriangle, ArrowLeftRight, Truck, Warehouse } from "lucide-react";
import { Select } from "@/components/forms";
import type { InstallSourceSectionsProps } from "@/types/DigitalTwinView/DigitalTwinViewTypes";
import type { TireAsset, WheelPosition } from "@/types/TireManagement/tires";

/**
 * Format label seragam untuk opsi ban yang sedang terpasang di gandar truk
 */
function formatSlotTireOptionLabel(tire: TireAsset): string {
  return `Posisi ${tire.currentPosition} • No Seri: ${tire.serialNumber} (${tire.brand} - ${tire.retreadStatus}) • Tapak: ${tire.treadDepthMm} mm`;
}

interface EmptySourceNoticeProps {
  variant?: "warning" | "neutral";
  title?: string;
  description: string;
}

/**
 * Pesan ringkas saat sumber ban yang dipilih kosong
 */
function EmptySourceNotice({
  variant = "neutral",
  title,
  description,
}: EmptySourceNoticeProps) {
  if (variant === "warning") {
    return (
      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2">
        {title && (
          <div className="flex items-center gap-2 font-black text-amber-800">
            <AlertTriangle size={18} className="text-amber-600 shrink-0" />
            <span>{title}</span>
          </div>
        )}
        <p className="text-[11px] leading-relaxed text-amber-800">
          {description}
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-700">
      <p className="text-xs">{description}</p>
    </div>
  );
}

/**
 * Panel pemilih kandidat ban sesuai tab sumber yang aktif
 */
export default function InstallSourceSections({
  sourceType,
  truckUnitCode,
  targetPosition,
  warehouseTires,
  selectedWarehouseTireId,
  onChangeWarehouseTireId,
  availableInternalTires,
  selectedInternalPosition,
  onChangeInternalPosition,
  otherTrucks,
  selectedDonorTruckId,
  selectedDonorTruckUnitCode,
  availableDonorTires,
  selectedDonorTireId,
  onChangeDonorTruckId,
  onChangeDonorTireId,
}: InstallSourceSectionsProps) {
  if (sourceType === "WAREHOUSE") {
    if (warehouseTires.length === 0) {
      return (
        <EmptySourceNotice
          variant="warning"
          title="Stok Ban di Gudang Pool Kosong"
          description='Tidak ada stok ban siap pakai di gudang. Anda dapat memilih tab "Tukar Roda Truk Ini" (misal memindahkan ban serep S1) atau "Dari Truk Lain".'
        />
      );
    }

    return (
      <Select
        label="Pilih Ban Siap Pakai di Gudang Pool"
        icon={Warehouse}
        value={selectedWarehouseTireId}
        onChange={(e) => onChangeWarehouseTireId(e.target.value)}
        options={warehouseTires.map((t) => ({
          value: t.id,
          label: `${t.serialNumber} • ${t.brand} (${t.retreadStatus}) • Tapak: ${t.treadDepthMm || 14} mm`,
        }))}
        helperText={`Tersedia ${warehouseTires.length} ban siap pasang di gudang pool.`}
      />
    );
  }

  if (sourceType === "INTERNAL_SLOT") {
    if (availableInternalTires.length === 0) {
      return (
        <EmptySourceNotice
          description={`Tidak ada ban lain yang terpasang pada unit ${truckUnitCode} saat ini.`}
        />
      );
    }

    return (
      <Select
        label={`Pilih Roda Donor di Unit ${truckUnitCode}`}
        icon={ArrowLeftRight}
        value={selectedInternalPosition}
        onChange={(e) =>
          onChangeInternalPosition(e.target.value as WheelPosition)
        }
        options={availableInternalTires.map((t) => ({
          value: t.currentPosition,
          label: formatSlotTireOptionLabel(t),
        }))}
        helperText="Ban dari posisi yang dipilih akan dipindahkan ke slot kosong saat ini."
      />
    );
  }

  if (otherTrucks.length === 0) {
    return (
      <EmptySourceNotice description="Tidak ada unit truk lain yang terdaftar di pool." />
    );
  }

  return (
    <div className="space-y-3">
      <Select
        label="Pilih Unit Truk Donor"
        icon={Truck}
        value={selectedDonorTruckId}
        onChange={(e) => onChangeDonorTruckId(e.target.value)}
        options={otherTrucks.map((t) => ({
          value: t.id,
          label: `${t.unitCode} (${t.plateNumber}) • ${t.brand} (${t.tires.length} Roda)`,
        }))}
      />

      {availableDonorTires.length === 0 ? (
        <EmptySourceNotice
          variant="warning"
          description="Unit truk ini tidak memiliki ban terpasang."
        />
      ) : (
        <Select
          label="Pilih Ban yang Ingin Diambil dari Unit Donor"
          value={selectedDonorTireId}
          onChange={(e) => onChangeDonorTireId(e.target.value)}
          options={availableDonorTires.map((t) => ({
            value: t.id,
            label: formatSlotTireOptionLabel(t),
          }))}
          helperText={`Ban ini akan dilepas dari ${selectedDonorTruckUnitCode || "unit donor"} dan dipasang ke slot ${targetPosition} ${truckUnitCode}.`}
        />
      )}
    </div>
  );
}
