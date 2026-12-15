// src/utils/tireManagement/tireCondition.ts
// Teks kondisi fisik & tahap vulkanisir (fungsi murni)
import type { TireAsset } from "@/types/TireManagement/tires";

type ConditionSource = Pick<
  TireAsset,
  "conditionState" | "lastInspectionPercent"
>;

/** Kondisi fisik untuk ditampilkan: "65%", atau keterangan bila belum diukur */
export function getConditionText(tire: ConditionSource): string {
  if (tire.conditionState === "NEEDS_INSPECTION") {
    return "Perlu inspeksi";
  }
  if (tire.conditionState === "UNKNOWN") {
    return "Belum diukur";
  }
  return `${tire.lastInspectionPercent}%`;
}

export interface RetreadStage {
  label: string;
  detail: string;
}

/** Ban bertujuan vulkanisir: masih menunggu di pool, atau sudah di vendor (PO disetujui) */
export function getRetreadStage(
  tire: Pick<TireAsset, "retreadOrder">,
): RetreadStage {
  const order = tire.retreadOrder;
  if (!order) {
    return { label: "Menunggu vulkanisir", detail: "Di pool, belum ada PO" };
  }
  if (!order.isAtVendor) {
    return {
      label: "Menunggu vulkanisir",
      detail: `Di pool, ${order.poNumber} belum disetujui`,
    };
  }
  return {
    label: "Di vendor",
    detail: `${order.supplierName} · ${order.poNumber}`,
  };
}
