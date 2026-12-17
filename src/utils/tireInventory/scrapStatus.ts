// src/utils/tireInventory/scrapStatus.ts
// Baris Area Afkir & Scrap: alasan, asal, dan sampai mana proses keputusannya
import {
  SCRAP_STATUS_STYLES,
  SCRAP_WAITING_WARNING_DAYS,
} from "@/constants/tireInventory";
import type {
  ScrapFilter,
  ScrapSortKey,
  ScrapStatus,
  ScrapTireRow,
} from "@/types/TireInventoryView";
import type {
  TireLifecycleEvent,
  TireLifecycleLocationStatus,
  TireLifecycleRecord,
} from "@/types/TireLifecycleView";
import {
  diffInDays,
  formatDayMonthYear,
  getTodayDateOnly,
} from "@/utils/dateLabels";
import { formatRupiah, isWheelPosition } from "@/utils/tireDetail";
import type { StatusText } from "./stockStatus";
import { getAfkirEvent, getLastCycle } from "./tireCycle";

const SCRAP_LOCATION_STATUSES = new Set<TireLifecycleLocationStatus>([
  "PENDING_DISPOSAL",
  "DISPOSED_SCRAPPED",
  "DISPOSED_SOLD",
]);

function getScrapStatus(record: TireLifecycleRecord): ScrapStatus {
  if (record.currentLocationStatus !== "PENDING_DISPOSAL") {
    return "DONE";
  }
  return record.sourceTire.saleRequestedAt ? "WAITING_FINANCE" : "DECIDE";
}

/** "TRK-005 · H6" (null jika diafkir saat tidak terpasang) */
function getAfkirOrigin(event: TireLifecycleEvent | null): string | null {
  const position = isWheelPosition(event?.fromPosition)
    ? event?.fromPosition
    : null;
  const parts = [event?.unitCodeSnapshot, position].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : null;
}

function toScrapRow(record: TireLifecycleRecord): ScrapTireRow {
  const event = getAfkirEvent(record);
  return {
    record,
    status: getScrapStatus(record),
    cycle: getLastCycle(record),
    reason: event?.notes || record.disposalReason || "Alasan tidak dicatat",
    markedDate: event?.eventDate ?? null,
    origin: getAfkirOrigin(event),
  };
}

export function buildScrapRows(records: TireLifecycleRecord[]): ScrapTireRow[] {
  return records
    .filter((r) => SCRAP_LOCATION_STATUSES.has(r.currentLocationStatus))
    .map(toScrapRow);
}

export function countByScrapStatus(
  rows: ScrapTireRow[],
): Record<ScrapFilter, number> {
  const counts: Record<ScrapFilter, number> = {
    DECIDE: 0,
    WAITING_FINANCE: 0,
    DONE: 0,
    ALL: rows.length,
  };
  rows.forEach((row) => {
    counts[row.status] += 1;
  });
  return counts;
}

export interface ScrapStatusText extends StatusText {
  isOverdue: boolean;
}

function getFinalStatusText(
  record: TireLifecycleRecord,
  canViewFinancials: boolean,
): Pick<StatusText, "label" | "detail"> {
  const date = formatDayMonthYear(record.disposedAt);
  if (record.currentLocationStatus === "DISPOSED_SCRAPPED") {
    return { label: "Dimusnahkan", detail: date };
  }
  const hasPrice = canViewFinancials && record.salePrice !== undefined;
  return {
    label: "Dijual",
    detail: hasPrice ? `${formatRupiah(record.salePrice)} · ${date}` : date,
  };
}

export function getScrapStatusText(
  row: ScrapTireRow,
  today: string,
  canViewFinancials: boolean,
): ScrapStatusText {
  const { label, dotClassName } = SCRAP_STATUS_STYLES[row.status];
  if (row.status === "DONE") {
    const final = getFinalStatusText(row.record, canViewFinancials);
    return { ...final, dotClassName, isOverdue: false };
  }
  if (row.status === "WAITING_FINANCE") {
    const requestedAt = row.record.sourceTire.saleRequestedAt ?? today;
    const date = getTodayDateOnly(new Date(requestedAt));
    return {
      label,
      detail: `Diajukan ${formatDayMonthYear(date)}`,
      dotClassName,
      isOverdue: false,
    };
  }
  const days = row.markedDate ? diffInDays(row.markedDate, today) : 0;
  return {
    label,
    detail: days > 0 ? `Sudah ${days} hari` : "Hari ini",
    dotClassName,
    isOverdue: days > SCRAP_WAITING_WARNING_DAYS,
  };
}

export const SCRAP_SORT_COMPARATORS: Record<
  ScrapSortKey,
  (a: ScrapTireRow, b: ScrapTireRow) => number
> = {
  serial: (a, b) => a.record.serialNumber.localeCompare(b.record.serialNumber),
  markedDate: (a, b) => (a.markedDate ?? "").localeCompare(b.markedDate ?? ""),
  distance: (a, b) => a.record.accumulatedKm - b.record.accumulatedKm,
};
