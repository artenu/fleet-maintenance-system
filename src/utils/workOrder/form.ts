// src/utils/workOrder/form.ts
// Form SPK: unit bengkel, baris sparepart, dan payload ke BE (fungsi murni)
import type {
  ChassisDto,
  CreateWorkOrderDto,
  FleetServiceStatusDto,
  WorkOrderDto,
  WorkOrderItemInputDto,
} from "@/types/apiDtos";
import type {
  PartLine,
  WorkOrderFormValues,
  WorkshopUnit,
} from "@/types/WorkOrdersView";

export const createPartLine = (): PartLine => ({
  key: crypto.randomUUID(),
  itemId: "",
  servicePlanId: "",
  quantity: 0,
});

export const EMPTY_WORK_ORDER: WorkOrderFormValues = {
  unitId: "",
  complaint: "",
  mechanicName: "",
  lines: [],
};

export function toWorkOrderForm(order: WorkOrderDto): WorkOrderFormValues {
  return {
    unitId: order.unit.id,
    complaint: order.complaint,
    mechanicName: order.mechanicName ?? "",
    lines: order.items.map((line) => ({
      key: line.id,
      itemId: line.item.id,
      servicePlanId: line.servicePlan?.id ?? "",
      quantity: line.quantity,
    })),
  };
}

export function toWorkshopUnits(
  rigs: FleetServiceStatusDto[],
  chassisList: ChassisDto[],
): WorkshopUnit[] {
  return [
    ...rigs.map(({ vehicle }) => ({
      value: vehicle.id,
      label: `${vehicle.unitCode} · ${vehicle.plateNumber}`,
      subLabel: "Truk",
      kind: "TRACTOR_HEAD" as const,
    })),
    ...chassisList.map((chassis) => ({
      value: chassis.id,
      label: chassis.chassisCode,
      subLabel: chassis.currentHead
        ? `Sasis, digandeng ${chassis.currentHead.unitCode}`
        : "Sasis di pool",
      kind: "CHASSIS" as const,
    })),
  ];
}

export const isLineComplete = (line: PartLine): boolean =>
  Boolean(line.itemId) && line.quantity > 0;

export function isFormValid(form: WorkOrderFormValues): boolean {
  return (
    Boolean(form.unitId && form.complaint.trim()) &&
    form.lines.every(isLineComplete)
  );
}

export function toItemInputs(lines: PartLine[]): WorkOrderItemInputDto[] {
  return lines.map((line) => ({
    itemId: line.itemId,
    quantity: line.quantity,
    servicePlanId: line.servicePlanId || undefined,
  }));
}

export function toCreatePayload(
  form: WorkOrderFormValues,
  unit: WorkshopUnit,
): CreateWorkOrderDto {
  return {
    vehicleId: unit.kind === "TRACTOR_HEAD" ? unit.value : undefined,
    chassisId: unit.kind === "CHASSIS" ? unit.value : undefined,
    complaint: form.complaint.trim(),
    mechanicName: form.mechanicName.trim() || undefined,
    items: toItemInputs(form.lines),
  };
}
