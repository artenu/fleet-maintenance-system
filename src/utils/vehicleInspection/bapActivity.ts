// src/utils/vehicleInspection/bapActivity.ts
// Nilai di riwayat BAP ➔ teks yang mudah dibaca
import type { BapChangeDto } from "@/types/apiDtos";
import { formatThousand } from "@/utils/formatters";
import { CONDITION_LABEL, formatDateTime } from "./labels";

type ChangeValue = BapChangeDto["before"];

function isConditionCode(value: string): value is keyof typeof CONDITION_LABEL {
  return value in CONDITION_LABEL;
}

/** "B" ➔ "Baik", true ➔ "Ya", 152000 ➔ "152.000", null ➔ "-" */
export function formatChangeValue(field: string, value: ChangeValue): string {
  if (value === null || value === "") {
    return "-";
  }
  if (typeof value === "boolean") {
    return value ? "Ya" : "Tidak";
  }
  if (typeof value === "number") {
    return formatThousand(value);
  }
  if (field.endsWith(".condition") && isConditionCode(value)) {
    return CONDITION_LABEL[value];
  }
  if (field === "inspectedAt") {
    return formatDateTime(value);
  }
  return value;
}

function isBapChange(value: unknown): value is BapChangeDto {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const change = value as Record<string, unknown>;
  return typeof change.field === "string" && typeof change.label === "string";
}

function toNames(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((name): name is string => typeof name === "string")
    : [];
}

export interface ChangeRow {
  label: string;
  before: string;
  after: string;
}

/** Tiap field BAP yang berubah, nilainya sudah mudah dibaca */
export function toBapChangeRows(changes: unknown): ChangeRow[] {
  if (!Array.isArray(changes)) {
    return [];
  }
  return changes.filter(isBapChange).map((change) => ({
    label: change.label,
    before: formatChangeValue(change.field, change.before),
    after: formatChangeValue(change.field, change.after),
  }));
}

/** "+ foto-baru.jpg" / "− foto-lama.jpg" */
export function toBapFileLines(metadata: Record<string, unknown>): string[] {
  return [
    ...toNames(metadata.attachmentsAdded).map((name) => `+ ${name}`),
    ...toNames(metadata.attachmentsRemoved).map((name) => `− ${name}`),
  ];
}

/** Catatan status, mis. persetujuan yang dibatalkan karena revisi */
export function toBapNotes(metadata: Record<string, unknown>): string[] {
  const isReapproval =
    metadata.statusBefore === "APPROVED" &&
    metadata.statusAfter === "SUBMITTED";
  return isReapproval ? ["Persetujuan dibatalkan, perlu disetujui ulang"] : [];
}
