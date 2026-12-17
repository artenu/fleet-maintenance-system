// src/constants/truckCoupling/truckCouplingConstants.ts
import type { ChassisType } from "@/types/TireManagement/tires";
import type { CouplingFilter } from "@/types/TruckCouplingView/TruckCouplingViewTypes";

/** Urutan chip filter di atas tabel */
export const COUPLING_FILTERS: { id: CouplingFilter; label: string }[] = [
  { id: "ALL", label: "Semua" },
  { id: "20FT", label: "20ft" },
  { id: "40FT", label: "40ft" },
  { id: "INCOMPLETE", label: "Ban belum lengkap" },
  { id: "NO_CHASSIS", label: "Tanpa sasis" },
  { id: "STANDBY", label: "Sasis standby" },
];

/** Pilihan sumbu sasis; jumlah ban sudah termasuk 6 ban kepala truk */
export const CHASSIS_AXLE_OPTIONS: {
  value: ChassisType;
  label: string;
  detail?: string;
}[] = [
  { value: "2_AXLE", label: "2 sumbu · 14 ban" },
  {
    value: "3_AXLE_14",
    label: "3 sumbu · 14 ban",
    detail: "Sumbu belakang tanpa ban",
  },
  { value: "3_AXLE", label: "3 sumbu · 18 ban" },
];

export function getAxleOptionLabel(type: ChassisType): string {
  return (
    CHASSIS_AXLE_OPTIONS.find((option) => option.value === type)?.label ?? type
  );
}
