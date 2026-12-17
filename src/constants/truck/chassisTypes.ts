// src/constants/truck/chassisTypes.ts
// Satu sumber untuk jenis sasis: jumlah sumbu, jumlah ban, dan labelnya
import type { ChassisType } from "@/types/TireManagement/tires";

interface ChassisTypeInfo {
  axleCount: 2 | 3;
  /** Ban di sasis saja (C1–C8 atau C1–C12) */
  trailerTires: 8 | 12;
  /** Termasuk 6 ban kepala truk */
  totalTires: 14 | 18;
}

export const CHASSIS_TYPE_INFO: Record<ChassisType, ChassisTypeInfo> = {
  "2_AXLE": { axleCount: 2, trailerTires: 8, totalTires: 14 },
  // Sumbu paling belakang ada, tapi tidak dipasangi ban
  "3_AXLE_14": { axleCount: 3, trailerTires: 8, totalTires: 14 },
  "3_AXLE": { axleCount: 3, trailerTires: 12, totalTires: 18 },
};

/** "3 Sumbu • 14 Ban" */
export function getChassisTypeLabel(type: ChassisType): string {
  const { axleCount, totalTires } = CHASSIS_TYPE_INFO[type];
  return `${axleCount} Sumbu • ${totalTires} Ban`;
}
