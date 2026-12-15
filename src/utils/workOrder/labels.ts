// src/utils/workOrder/labels.ts
import type { WorkOrderDto, WorkOrderStatusDto } from "@/types/apiDtos";
import type { StatusStyle } from "@/utils/sparepart";

export const WORK_ORDER_STATUS: Record<WorkOrderStatusDto, StatusStyle> = {
  OPEN: { label: "Sedang dikerjakan", variant: "warning" },
  COMPLETED: { label: "Selesai", variant: "success" },
  CANCELLED: { label: "Dibatalkan", variant: "neutral" },
};

/** "Buka" ➔ "Selesai" ➔ "Batal": tanggal yang relevan untuk status sekarang */
export function getClosedAt(order: WorkOrderDto): string | null {
  return order.completedAt ?? order.cancelledAt;
}

/** Sparepart yang stoknya tidak cukup untuk menutup SPK */
export function getShortItems(order: WorkOrderDto): WorkOrderDto["items"] {
  if (order.status !== "OPEN") {
    return [];
  }
  const needed = new Map<string, number>();
  order.items.forEach((line) => {
    needed.set(line.item.id, (needed.get(line.item.id) ?? 0) + line.quantity);
  });
  return order.items.filter(
    (line) => (needed.get(line.item.id) ?? 0) > line.stockQuantity,
  );
}

export function matchesSearch(order: WorkOrderDto, search: string): boolean {
  const keyword = search.trim().toLowerCase();
  return [
    order.workOrderNumber,
    order.unit.code,
    order.unit.plateNumber,
    order.complaint,
    order.mechanicName,
  ].some((text) => text?.toLowerCase().includes(keyword));
}
