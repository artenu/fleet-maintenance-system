// src/types/WorkOrdersView/index.ts
import type { ServicePlanDto, WorkOrderStatusDto } from "@/types/apiDtos";

export type WorkOrderFilter = WorkOrderStatusDto;

/** Satu baris sparepart di form SPK */
export interface PartLine {
  key: string;
  itemId: string;
  servicePlanId: string;
  quantity: number;
}

/** Truk atau sasis yang bisa dibuatkan SPK */
export interface WorkshopUnit {
  value: string;
  label: string;
  subLabel?: string;
  kind: ServicePlanDto["target"];
}

export interface WorkOrderFormValues {
  unitId: string;
  complaint: string;
  mechanicName: string;
  lines: PartLine[];
}
