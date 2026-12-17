// src/utils/dashboard/fleetTruckText/truckNotice.ts
// Kotak peringatan di modal detail truk
import type {
  FleetTruckRow,
  TireIssue,
} from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import type { TireAsset } from "@/types/TireManagement/tires";
import { countReadyTiresBySize } from "../fleetStock";

export interface TruckNotice {
  tone: "danger" | "warning";
  title: string;
  text: string;
}

function getSpareStockText(
  tire: TireAsset,
  warehouseTires: TireAsset[],
): string {
  const ready = countReadyTiresBySize(warehouseTires, tire.size);
  return ready > 0
    ? `Stok gudang tersedia ${ready} ban siap pakai ukuran ${tire.size}.`
    : `Stok gudang ukuran ${tire.size} kosong.`;
}

function joinPositions(issues: TireIssue[]): string {
  return issues.map((issue) => issue.position).join(", ");
}

function getUnfitText(row: FleetTruckRow, warehouseTires: TireAsset[]): string {
  const { tires, bap } = row;
  if (tires.dangerIssues.length > 0) {
    const stock = getSpareStockText(tires.dangerIssues[0].tire, warehouseTires);
    return `ganti ban ${joinPositions(tires.dangerIssues)} dulu. ${stock}`;
  }
  if (tires.installedCount < tires.activeCount) {
    return "pasang ban di semua posisi roda dulu.";
  }
  return `perbaiki temuan BAP (${bap?.mainDefect ?? "kerusakan"}) dulu, lalu buat BAP baru.`;
}

/** Kotak merah/kuning di bawah kartu: apa yang harus dilakukan sebelum jalan */
export function getTruckNotice(
  row: FleetTruckRow,
  warehouseTires: TireAsset[],
): TruckNotice | null {
  if (row.readiness.status === "UNFIT") {
    return {
      tone: "danger",
      title: "Tidak boleh jalan:",
      text: getUnfitText(row, warehouseTires),
    };
  }
  if (row.readiness.status === "CHECK") {
    return {
      tone: "warning",
      title: "Boleh jalan,",
      text: `tapi cek ban ${joinPositions(row.tires.warningIssues)} secepatnya.`,
    };
  }
  return null;
}
