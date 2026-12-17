// src/utils/tireDetail/tireDetail.ts
// Fungsi murni untuk menampilkan event & status ban dengan bahasa sederhana
import { getRetreadStage } from "@/utils/tireManagement/tireCondition";
import {
  EVENT_KIND_BY_TYPE,
  EXPIRY_WARNING_DAYS,
  MAX_PUNCTURES,
  MUTATION_EVENT_TYPES,
  PLACE_POSITION_LABELS,
  type TireEventKind,
} from "@/constants/tireDetail";
import type {
  TireEventType,
  TireLifecycleEvent,
  TireLifecycleRecord,
} from "@/types/TireLifecycleView";
import type { RetreadStatus } from "@/types/TireManagement/tires";
import { calculateTireExpiryInfo } from "@/utils/tireManagement/tireCalculations";
import {
  diffInDays,
  formatDayMonth,
  formatDayMonthYear,
} from "@/utils/dateLabels";

export function getEventKind(type: TireEventType): TireEventKind {
  return EVENT_KIND_BY_TYPE[type];
}

/** "GUDANG" ➔ "Gudang", "H3" tetap "H3" */
export function formatPositionLabel(position?: string | null): string {
  if (!position) {
    return "—";
  }
  return PLACE_POSITION_LABELS[position] ?? position;
}

const WHEEL_POSITION_PATTERN = /^[HC]\d+$/;

/** "H3" / "C10" = posisi roda (bukan gudang/afkir/vulkanisir) */
export function isWheelPosition(position?: string | null): boolean {
  return Boolean(position && WHEEL_POSITION_PATTERN.test(position));
}

export function isPlacePosition(position?: string | null): boolean {
  return Boolean(position && PLACE_POSITION_LABELS[position]);
}

/** 32200 ➔ "32.200 km" */
export function formatKm(km?: number | null): string {
  if (km === null || km === undefined) {
    return "—";
  }
  return `${new Intl.NumberFormat("id-ID").format(Math.round(km))} km`;
}

/** 4250000 ➔ "Rp 4.250.000" */
export function formatRupiah(amount?: number | null): string {
  if (amount === null || amount === undefined) {
    return "—";
  }
  return `Rp ${new Intl.NumberFormat("id-ID").format(amount)}`;
}

/** Label "Hari ini" / "Kemarin" / "26 Des" (+tahun jika beda tahun) */
export function formatRelativeDay(date: string, today: string): string {
  const offset = diffInDays(date, today);
  if (offset === 0) {
    return "Hari ini";
  }
  if (offset === 1) {
    return "Kemarin";
  }
  return date.slice(0, 4) === today.slice(0, 4)
    ? formatDayMonth(date)
    : formatDayMonthYear(date);
}

export function getRetreadText(status: RetreadStatus): {
  value: string;
  sub: string;
} {
  if (status === "R0") {
    return { value: "R0 · baru", sub: "Belum pernah divulkanisir" };
  }
  if (status === "AFKIR") {
    return { value: "Afkir", sub: "Tidak bisa divulkanisir lagi" };
  }
  const times = status.slice(1);
  return {
    value: status,
    sub: `Sudah ${times}× vulkanisir`,
  };
}

/** Lokasi singkat: "TRK-003 · H3", "Gudang", "Area afkir", "Terjual 12 Nov 2026" */
export function getTireLocationText(record: TireLifecycleRecord): string {
  switch (record.currentLocationStatus) {
    case "MOUNTED":
      return `${record.currentUnitCode ?? "Truk"} · ${record.currentPosition}`;
    case "WAREHOUSE":
      return "Gudang pool";
    case "RETREAD":
      return getRetreadStage(record.sourceTire).label;
    case "PENDING_DISPOSAL":
      return "Area afkir";
    case "DISPOSED_SCRAPPED":
      return `Dimusnahkan ${formatDayMonthYear(record.disposedAt)}`;
    default:
      return `Terjual ${formatDayMonthYear(record.disposedAt)}`;
  }
}

/** Warna bar kondisi fisik: hijau ≥60, kuning ≥30, merah <30 */
export function getConditionBarClass(percent: number): string {
  if (percent >= 60) {
    return "bg-emerald-600";
  }
  if (percent >= 30) {
    return "bg-amber-600";
  }
  return "bg-red-600";
}

/** Urutan kejadian: tanggal, lalu waktu dicatat (id hanya untuk data tanpa waktu) */
export function compareEventsAsc(
  a: TireLifecycleEvent,
  b: TireLifecycleEvent,
): number {
  return (
    a.eventDate.localeCompare(b.eventDate) ||
    (a.createdAt ?? "").localeCompare(b.createdAt ?? "") ||
    a.id.localeCompare(b.id)
  );
}

const compareEventsDesc = (a: TireLifecycleEvent, b: TireLifecycleEvent) =>
  compareEventsAsc(b, a);

/** Event terbaru di atas */
export function sortEventsNewestFirst(
  events: TireLifecycleEvent[],
): TireLifecycleEvent[] {
  return [...events].sort(compareEventsDesc);
}

/** Perubahan terakhir (abaikan inspeksi rutin jika ada event lain) */
export function getLastChangeEvent(
  record: TireLifecycleRecord,
): TireLifecycleEvent | null {
  const sorted = sortEventsNewestFirst(record.events);
  return sorted.find((e) => e.eventType !== "INSPECTED") ?? sorted[0] ?? null;
}

/** Ringkasan satu baris: "Rotasi H1 → H3", "Dipasang di C3", ... */
export function describeEventShort(event: TireLifecycleEvent): string {
  const from = formatPositionLabel(event.fromPosition);
  const to = formatPositionLabel(event.toPosition);
  switch (event.eventType) {
    case "PURCHASED":
      return "Dibeli";
    case "RECEIVED_TO_WAREHOUSE":
      return "Diterima di gudang";
    case "INSTALLED":
      return `Dipasang di ${to}`;
    case "REMOVED":
      return `Dilepas dari ${from} ke ${to.toLowerCase()}`;
    case "ROTATED":
    case "TRANSFERRED":
      return `Rotasi ${from} → ${to}`;
    case "SPARE_SWAP":
      return `Serep dipakai di ${to}`;
    case "INSPECTED":
      return `Inspeksi · kondisi ${event.physicalPercent ?? "-"}%`;
    case "PUNCTURE_REPAIRED":
      return "Tambal bocor";
    case "SENT_TO_RETREAD":
      return "Dikirim vulkanisir";
    case "RETREADED":
      return `Selesai vulkanisir (${event.retreadStatusAfter ?? "-"})`;
    case "OVERRIDE_APPROVED":
      return "Toleransi +5.000 km disetujui";
    case "MARKED_AFKIR":
      return "Diafkir";
    case "DISPOSED_SCRAPPED":
      return "Dimusnahkan";
    default:
      return "Dijual";
  }
}

export interface TireAlert {
  level: "warning" | "danger";
  text: string;
}

function isActiveTire(record: TireLifecycleRecord): boolean {
  return ["MOUNTED", "WAREHOUSE", "RETREAD"].includes(
    record.currentLocationStatus,
  );
}

function getExpiryAlert(record: TireLifecycleRecord): TireAlert | null {
  const expiry = calculateTireExpiryInfo(record.sourceTire);
  if (!expiry.expiryDate || expiry.daysRemaining === null) {
    return null;
  }
  if (expiry.daysRemaining < 0) {
    return {
      level: "danger",
      text: `Masa pakai habis ${formatDayMonth(expiry.expiryDate)}`,
    };
  }
  if (expiry.daysRemaining <= EXPIRY_WARNING_DAYS) {
    return {
      level: "warning",
      text: `Masa pakai habis ${formatDayMonth(expiry.expiryDate)}`,
    };
  }
  return null;
}

function getPunctureAlert(record: TireLifecycleRecord): TireAlert | null {
  if (record.totalPunctures >= MAX_PUNCTURES) {
    return {
      level: "danger",
      text: `${record.totalPunctures}× tambal, wajib afkir`,
    };
  }
  if (record.totalPunctures === MAX_PUNCTURES - 1) {
    return { level: "warning", text: `Sudah ${record.totalPunctures}× tambal` };
  }
  return null;
}

function getConditionAlert(record: TireLifecycleRecord): TireAlert | null {
  if (record.sourceTire.conditionState === "NEEDS_INSPECTION") {
    return {
      level: "warning",
      text: "Perlu inspeksi ulang setelah vulkanisir",
    };
  }
  if (record.currentLocationStatus !== "MOUNTED") {
    return null;
  }
  if (record.lastPhysicalPercent < 30) {
    return {
      level: "danger",
      text: `Kondisi fisik ${record.lastPhysicalPercent}%`,
    };
  }
  return null;
}

/** Peringatan untuk ban yang masih aktif (masa pakai, tambal, kondisi) */
export function getTireAlerts(record: TireLifecycleRecord): TireAlert[] {
  if (!isActiveTire(record)) {
    return [];
  }
  return [
    getConditionAlert(record),
    getExpiryAlert(record),
    getPunctureAlert(record),
  ].filter((alert): alert is TireAlert => alert !== null);
}

export type TireSummaryTone =
  "ok" | "warning" | "danger" | "decision" | "final";

export interface TireStatusSummary {
  tone: TireSummaryTone;
  title: string;
  text: string;
}

/** Kotak status di tab "Status terakhir" (hijau / kuning / merah / oranye / abu) */
export function getTireStatusSummary(
  record: TireLifecycleRecord,
): TireStatusSummary {
  if (record.currentLocationStatus === "PENDING_DISPOSAL") {
    return {
      tone: "decision",
      title: "Perlu keputusan:",
      text: "ban ini sudah diafkir. Tetapkan status akhirnya: dimusnahkan atau dijual.",
    };
  }
  if (
    record.currentLocationStatus === "DISPOSED_SCRAPPED" ||
    record.currentLocationStatus === "DISPOSED_SOLD"
  ) {
    return {
      tone: "final",
      title: "Selesai:",
      text: record.disposalReason ?? "Status akhir sudah ditetapkan.",
    };
  }
  const alerts = getTireAlerts(record);
  const danger = alerts.filter((a) => a.level === "danger");
  if (danger.length > 0) {
    return {
      tone: "danger",
      title: "Perlu tindakan:",
      text: `${alerts.map((a) => a.text).join(", ")}.`,
    };
  }
  if (alerts.length > 0) {
    return {
      tone: "warning",
      title: "Perhatikan:",
      text: `${alerts.map((a) => a.text).join(", ")}.`,
    };
  }
  return { tone: "ok", title: "Semua normal.", text: "Tidak ada peringatan." };
}

export interface MutationRow {
  event: TireLifecycleEvent;
  record: TireLifecycleRecord;
  kind: TireEventKind;
}

/** Ratakan event perpindahan ban dari semua ban (≈ GET /tire-events), terbaru dulu */
export function buildMutationRows(
  records: TireLifecycleRecord[],
): MutationRow[] {
  return records
    .flatMap((record) =>
      record.events
        .filter((event) => MUTATION_EVENT_TYPES.has(event.eventType))
        .map((event) => ({
          event,
          record,
          kind: getEventKind(event.eventType),
        })),
    )
    .sort((a, b) => compareEventsDesc(a.event, b.event));
}

/** Apakah event ini pemasangan pertama ban (pemakaian pertama) */
export function isFirstInstallEvent(
  event: TireLifecycleEvent,
  record: TireLifecycleRecord,
): boolean {
  const firstInstall = [...record.events]
    .filter((e) => e.eventType === "INSTALLED")
    .sort(compareEventsAsc)[0];
  return firstInstall?.id === event.id;
}
