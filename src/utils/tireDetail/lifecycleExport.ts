// src/utils/tireDetail/lifecycleExport.ts
// Baris "Unduh Excel" Historical Ban (harga hanya untuk Admin & Finance)
import { TIRE_LOCATION_STYLES } from "@/constants/tireDetail";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";
import type { CsvCell } from "@/utils/exportCsv";
import {
  describeEventShort,
  getLastChangeEvent,
  getTireLocationText,
} from "./tireDetail";

export function getLifecycleExportHeaders(
  canViewFinancials: boolean,
): string[] {
  const base = [
    "Nomor seri",
    "Merek",
    "Ukuran",
    "Tahun buat",
    "Status",
    "Lokasi",
    "Kondisi (%)",
    "Level",
    "Jarak tempuh (km)",
    "Bocor/tambal",
    "Perubahan terakhir",
    "Tanggal perubahan",
  ];
  return canViewFinancials ? [...base, "Harga beli", "Harga jual"] : base;
}

export function buildLifecycleExportRows(
  records: TireLifecycleRecord[],
  canViewFinancials: boolean,
): CsvCell[][] {
  return records.map((record) => {
    const last = getLastChangeEvent(record);
    const row: CsvCell[] = [
      record.serialNumber,
      record.brand,
      record.size,
      record.productionYear,
      TIRE_LOCATION_STYLES[record.currentLocationStatus].label,
      getTireLocationText(record),
      record.lastPhysicalPercent,
      record.currentRetreadStatus,
      record.accumulatedKm,
      record.totalPunctures,
      last ? describeEventShort(last) : "",
      last?.eventDate ?? "",
    ];
    return canViewFinancials
      ? [...row, record.purchasePrice ?? "", record.salePrice ?? ""]
      : row;
  });
}
