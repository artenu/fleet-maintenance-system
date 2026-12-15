// src/components/digitalTwin/rotation/WarehouseReplaceSection.tsx
import { Select } from "@/components/forms";
import type { WarehouseReplaceSectionProps } from "@/types/DigitalTwinView/DigitalTwinViewTypes";
import SourceDestinationPicker from "./SourceDestinationPicker";

/**
 * Seksi form untuk Mode 2: Ganti Ban dari Gudang (Replace from Warehouse)
 */
export default function WarehouseReplaceSection({
  sourcePosition,
  sourceTireSerialNumber,
  warehouseTireId,
  onChangeWarehouseTireId,
  warehouseTireOptions,
  sourceDestination,
  onChangeSourceDestination,
}: WarehouseReplaceSectionProps) {
  return (
    <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3.5 space-y-3">
      <Select
        label={`Pilih Ban dari Gudang (Untuk Dipasang ke ${sourcePosition}):`}
        value={warehouseTireId}
        onChange={(e) => onChangeWarehouseTireId(e.target.value)}
        options={warehouseTireOptions}
        required
      />

      <SourceDestinationPicker
        tireSerialNumber={sourceTireSerialNumber}
        value={sourceDestination}
        onChange={onChangeSourceDestination}
      />
    </div>
  );
}
