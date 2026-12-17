// src/components/truckCoupling/ChassisAxleCell.tsx
// Sumbu & ban sasis: dropdown untuk Admin, teks biasa untuk role lain.
// ATMS tidak mengirim data ini, jadi FMS yang menyimpannya.
import { ActionMenu } from "@/components/common";
import {
  CHASSIS_AXLE_OPTIONS,
  getAxleOptionLabel,
} from "@/constants/truckCoupling";
import type { ChassisTrailerAsset } from "@/types/TireManagement/tires";
import type { ChangeChassisAxle } from "@/types/TruckCouplingView/TruckCouplingViewTypes";

interface ChassisAxleCellProps {
  chassis: ChassisTrailerAsset;
  isSaving: boolean;
  onChangeAxle?: ChangeChassisAxle;
}

export default function ChassisAxleCell({
  chassis,
  isSaving,
  onChangeAxle,
}: ChassisAxleCellProps) {
  const label = getAxleOptionLabel(chassis.type);
  if (!onChangeAxle) {
    return <span>{label}</span>;
  }
  return (
    <ActionMenu
      ariaLabel={`Sumbu & ban ${chassis.chassisCode}: ${label}`}
      triggerLabel={label}
      disabled={isSaving}
      items={CHASSIS_AXLE_OPTIONS.map((option) => ({
        label: option.label,
        detail: option.detail,
        isSelected: option.value === chassis.type,
        onSelect: () => {
          if (option.value !== chassis.type) {
            onChangeAxle(chassis, option.value);
          }
        },
      }))}
    />
  );
}
