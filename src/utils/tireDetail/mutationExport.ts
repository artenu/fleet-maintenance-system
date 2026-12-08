// src/utils/tireDetail/mutationExport.ts
// Baris tabel untuk "Unduh Excel" Log Mutasi (tabel tetap tersedia lewat unduhan)
import { TIRE_EVENT_KIND_STYLES } from "@/constants/tireDetail";
import type { CsvCell } from "@/utils/exportCsv";
import { formatPositionLabel } from "./tireDetail";
import type { MutationEntry } from "./mutationFeed";

export const MUTATION_EXPORT_HEADERS = [
  "Tanggal",
  "Jenis",
  "Nomor seri",
  "Merek",
  "Dari",
  "Ke",
  "Truk / sasis",
  "Odometer (km)",
  "Petugas",
  "Catatan",
];

export function buildMutationExportRows(entries: MutationEntry[]): CsvCell[][] {
  return entries.flatMap((entry) =>
    entry.rows.map((row) => [
      row.event.eventDate,
      TIRE_EVENT_KIND_STYLES[entry.kind].label,
      row.record.serialNumber,
      row.record.brand,
      formatPositionLabel(row.event.fromPosition),
      formatPositionLabel(row.event.toPosition),
      row.event.unitCodeSnapshot ?? "",
      row.event.odometerKm ?? "",
      row.event.actorName,
      entry.kind === "DIJUAL" ? "" : row.event.notes,
    ]),
  );
}
