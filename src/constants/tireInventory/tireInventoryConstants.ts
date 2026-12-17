// src/constants/tireInventory/tireInventoryConstants.ts
import type { RetreadStatus } from "@/types/TireManagement/tires";

export const TIRE_SIZE_OPTIONS = [
  { value: "10.00-20 16PR", label: "10.00-20 16PR (Standar Truk)" },
  { value: "1000 R20", label: "1000 R20 (Radial)" },
  { value: "11R22.5", label: "11R22.5 (Tubeless)" },
];

export const RETREAD_CASING_RECEIVE_OPTIONS: Array<{
  value: RetreadStatus;
  label: string;
}> = [
  { value: "R1", label: "R1 (Vulkanisir ke-1)" },
  { value: "R2", label: "R2 (Vulkanisir ke-2)" },
  { value: "R3", label: "R3 (Vulkanisir ke-3 - Batas Maksimal)" },
];
