// src/utils/tireDetail/mutationFeed.ts
// Feed Log Mutasi (desain 1b · A): satu kejadian = satu kalimat + diagram posisi
import type { TireEventKind } from "@/constants/tireDetail";
import type { RetreadStatus } from "@/types/TireManagement/tires";
import { formatKm, formatPositionLabel, type MutationRow } from "./tireDetail";

export type WheelMarkKind = "FROM" | "TO" | "SWAP";

export interface MutationEntry {
  id: string;
  date: string;
  kind: TireEventKind;
  rows: MutationRow[]; // 2 baris jika rotasi tukar posisi (H1 ↔ H3)
  isSwap: boolean;
}

export interface MutationDetailPart {
  tireId: string;
  serial: string;
  text: string;
}

const ROTATION_TYPES = new Set(["ROTATED", "TRANSFERRED"]);

function isMirroredRotation(a: MutationRow, b: MutationRow): boolean {
  return (
    ROTATION_TYPES.has(a.event.eventType) &&
    ROTATION_TYPES.has(b.event.eventType) &&
    a.event.eventDate === b.event.eventDate &&
    a.event.unitCodeSnapshot === b.event.unitCodeSnapshot &&
    a.event.fromPosition === b.event.toPosition &&
    a.event.toPosition === b.event.fromPosition
  );
}

/** Gabungkan dua rotasi yang saling bertukar posisi menjadi satu kejadian */
export function buildMutationEntries(rows: MutationRow[]): MutationEntry[] {
  const used = new Set<string>();
  const entries: MutationEntry[] = [];
  rows.forEach((row) => {
    if (used.has(row.event.id)) {
      return;
    }
    used.add(row.event.id);
    const partner = rows.find(
      (other) => !used.has(other.event.id) && isMirroredRotation(row, other),
    );
    if (partner) {
      used.add(partner.event.id);
    }
    entries.push({
      id: row.event.id,
      date: row.event.eventDate,
      kind: row.kind,
      rows: partner ? [row, partner] : [row],
      isSwap: Boolean(partner),
    });
  });
  return entries;
}

function placeText(position?: string | null): string {
  return formatPositionLabel(position).toLowerCase();
}

/** Judul kartu: "Tukar posisi H1 ↔ H3", "Ban dipasang di C3", ... */
export function getMutationTitle(entry: MutationEntry): string {
  const { event } = entry.rows[0];
  const from = formatPositionLabel(event.fromPosition);
  const to = formatPositionLabel(event.toPosition);
  if (entry.isSwap) {
    return `Tukar posisi ${from} ↔ ${to}`;
  }
  switch (event.eventType) {
    case "INSTALLED":
      return `Ban dipasang di ${to}`;
    case "REMOVED":
      return event.toPosition === "GUDANG"
        ? `Ban dilepas dari ${from}, masuk gudang`
        : `Ban dilepas dari ${from} ke ${placeText(event.toPosition)}`;
    case "ROTATED":
    case "TRANSFERRED":
      return `Ban dipindah ${from} → ${to}`;
    case "SPARE_SWAP":
      return `Serep dipakai di ${to}`;
    case "SENT_TO_RETREAD":
      return "Dikirim ke vulkanisir";
    case "RETREADED":
      return "Selesai vulkanisir, kembali ke gudang";
    case "MARKED_AFKIR":
      return "Ban diafkir";
    case "DISPOSED_SCRAPPED":
      return "Ban dimusnahkan";
    default:
      return "Ban dijual";
  }
}

function retreadLabel(status?: RetreadStatus): string {
  if (!status || status === "R0") {
    return "baru";
  }
  return status === "AFKIR" ? "afkir" : `vulkanisir ${status}`;
}

function retreadChange(row: MutationRow): string {
  const { retreadStatusBefore: before, retreadStatusAfter: after } = row.event;
  if (before && after && before !== after) {
    return `${before} → ${after}`;
  }
  return after ?? row.record.currentRetreadStatus;
}

/** Catatan pendek dari petugas (dipotong agar satu baris) */
function shortNote(notes?: string): string {
  if (!notes) {
    return "";
  }
  return notes.length > 80 ? `${notes.slice(0, 77)}…` : notes;
}

function detailForRow(row: MutationRow): string {
  const { event } = row;
  switch (event.eventType) {
    case "INSTALLED":
      return event.fromPosition === "GUDANG" || !event.fromPosition
        ? ` dari gudang (${retreadLabel(event.retreadStatusAfter)})`
        : ` dari ${formatPositionLabel(event.fromPosition)}`;
    case "REMOVED":
      return event.physicalPercent !== undefined
        ? ` · kondisi ${event.physicalPercent}%`
        : "";
    case "ROTATED":
    case "TRANSFERRED":
      return ` pindah ke ${formatPositionLabel(event.toPosition)}`;
    case "SPARE_SWAP":
      return ` dari ${formatPositionLabel(event.fromPosition)} ke ${formatPositionLabel(event.toPosition)}`;
    case "SENT_TO_RETREAD":
    case "RETREADED":
      return ` · ${retreadChange(row)}`;
    case "MARKED_AFKIR":
      return event.notes ? ` · ${shortNote(event.notes)}` : "";
    case "DISPOSED_SCRAPPED":
      return row.record.disposalReason
        ? ` · ${shortNote(row.record.disposalReason)}`
        : "";
    default:
      return row.record.buyerName ? ` · ke ${row.record.buyerName}` : "";
  }
}

/** Baris isi: nomor seri tebal + keterangan (2 bagian jika tukar posisi) */
export function getMutationDetail(entry: MutationEntry): MutationDetailPart[] {
  return entry.rows.map((row) => ({
    tireId: row.record.tireId,
    serial: row.record.serialNumber,
    text: detailForRow(row),
  }));
}

/** Baris kecil: truk / gudang · km · petugas */
export function getMutationMeta(entry: MutationEntry): string {
  const { event } = entry.rows[0];
  const parts = [
    event.unitCodeSnapshot ?? "Gudang",
    event.odometerKm ? formatKm(event.odometerKm) : null,
    event.actorName,
  ];
  return parts.filter(Boolean).join(" · ");
}

const WHEEL_PATTERN = /^[HC]\d+$/;

/** Tanda posisi untuk diagram (null jika kejadian tidak melibatkan roda) */
export function getMutationMarks(
  entry: MutationEntry,
): Record<string, WheelMarkKind> | null {
  const { event } = entry.rows[0];
  const from = event.fromPosition ?? "";
  const to = event.toPosition ?? "";
  const marks: Record<string, WheelMarkKind> = {};
  if (entry.isSwap) {
    marks[from] = "SWAP";
    marks[to] = "SWAP";
  } else {
    if (WHEEL_PATTERN.test(from)) {
      marks[from] = "FROM";
    }
    if (WHEEL_PATTERN.test(to)) {
      marks[to] = "TO";
    }
  }
  const wheelMarks = Object.fromEntries(
    Object.entries(marks).filter(([code]) => WHEEL_PATTERN.test(code)),
  );
  // Diagram hanya satu jenis (kepala atau sasis): ikuti posisi tujuan
  const group = WHEEL_PATTERN.test(to) ? to[0] : from[0];
  const sameGroup = Object.fromEntries(
    Object.entries(wheelMarks).filter(([code]) => code[0] === group),
  );
  return Object.keys(sameGroup).length > 0 ? sameGroup : null;
}
