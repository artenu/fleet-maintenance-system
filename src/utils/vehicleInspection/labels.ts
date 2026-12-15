// src/utils/vehicleInspection/labels.ts
import type {
  VehicleInspectionDto,
  VehicleInspectionStatusDto,
} from "@/types/apiDtos";
import type { StatusStyle } from "@/utils/sparepart";

export const BAP_STATUS: Record<VehicleInspectionStatusDto, StatusStyle> = {
  DRAFT: { label: "Draft", variant: "neutral" },
  SUBMITTED: { label: "Menunggu persetujuan", variant: "purple" },
  APPROVED: { label: "Disetujui", variant: "success" },
};

type BapItem = VehicleInspectionDto["items"][number];

export const CONDITION_LABEL: Record<BapItem["condition"], string> = {
  B: "Baik",
  R: "Rusak",
  H: "Hilang",
  T: "Tidak ada",
  RM: "Rusak minor",
  RB: "Rusak berat",
};

export function getBapDefects(items: BapItem[]): BapItem[] {
  return items.filter((item) => item.condition !== "B");
}

/** "Layak jalan" / "Belum layak, 3 temuan" / "Aki bermasalah" */
export function getFitnessStyle(
  fitness: VehicleInspectionDto["fitness"],
): StatusStyle {
  if (fitness.isFitForDispatch) {
    return {
      label:
        fitness.totalDefects > 0
          ? `Layak jalan, ${fitness.totalDefects} temuan`
          : "Layak jalan",
      variant: "success",
    };
  }
  return {
    label:
      fitness.totalDefects > 0
        ? `Perlu tindakan, ${fitness.totalDefects} temuan`
        : "Perlu tindakan, aki bermasalah",
    variant: "warning",
  };
}

/** "2026-12-15T02:30:00Z" ➔ "15 Des 2026, 09.30" */
export function formatDateTime(value: string | null): string {
  if (!value) {
    return "-";
  }
  return new Date(value).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function getBatteryIssues(
  battery: VehicleInspectionDto["battery"],
): string[] {
  if (!battery) {
    return ["Aki belum diperiksa"];
  }
  const { battery1, battery2, caseLockedWithChain } = battery;
  return [
    battery1.condition !== "B" &&
      `Aki 1: ${CONDITION_LABEL[battery1.condition]}`,
    battery2.condition !== "B" &&
      `Aki 2: ${CONDITION_LABEL[battery2.condition]}`,
    !caseLockedWithChain && "Kotak aki belum digembok",
  ].filter((issue): issue is string => Boolean(issue));
}

/** "Budi Santoso (NIK 123)"; tanpa NIK cukup nama */
export function formatInspector(name: string, nik: string): string {
  return nik && nik !== "-" ? `${name} (${nik})` : name;
}
