// src/utils/tireEdit/tireActivity.ts
// Log "tire.update": { changes: [{ field, label, before, after }] } ➔ baris Sebelum / Sesudah
import { formatDayMonthYear } from "@/utils/dateLabels";
import { formatRupiah } from "@/utils/sparepart";
import type { ChangeRow } from "@/utils/vehicleInspection";

interface TireChange {
  field: string;
  label: string;
  before: unknown;
  after: unknown;
}

const DATE_FIELDS = new Set(["purchaseDate", "warehouseEntryDate"]);

function isTireChange(value: unknown): value is TireChange {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const change = value as Record<string, unknown>;
  return typeof change.field === "string" && typeof change.label === "string";
}

/** "12500000.00" ➔ "Rp 12.500.000", "2026-12-24" ➔ "24 Des 2026", null ➔ "-" */
export function formatTireChangeValue(field: string, value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "-";
  }
  if (field === "purchasePrice") {
    return formatRupiah(Number(value));
  }
  if (DATE_FIELDS.has(field)) {
    return formatDayMonthYear(String(value));
  }
  return String(value);
}

export function toTireChangeRows(changes: unknown): ChangeRow[] {
  if (!Array.isArray(changes)) {
    return [];
  }
  return changes.filter(isTireChange).map((change) => ({
    label: change.label,
    before: formatTireChangeValue(change.field, change.before),
    after: formatTireChangeValue(change.field, change.after),
  }));
}
