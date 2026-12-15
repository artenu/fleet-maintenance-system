// src/utils/dateLabels.ts
// Label tanggal berbahasa Indonesia yang singkat dan mudah dibaca (input "YYYY-MM-DD")
import {
  formatDateOnly,
  parseDateOnly,
} from "@/utils/auditSchedule/auditSchedule";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const DAY_NAMES = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

/** "2026-12-28" ➔ "28 Des" (null/invalid ➔ "-") */
export function formatDayMonth(value?: string | null): string {
  const date = parseDateOnly(value);
  if (!date) {
    return "-";
  }
  return `${date.getDate()} ${MONTH_SHORT[date.getMonth()]}`;
}

/** "2026-12-28" ➔ "28 Des 2026" */
export function formatDayMonthYear(value?: string | null): string {
  const date = parseDateOnly(value);
  if (!date) {
    return "-";
  }
  return `${formatDayMonth(value)} ${date.getFullYear()}`;
}

/** "2026-12-28" ➔ "Senin, 28 Des" */
export function formatWeekdayDayMonth(value?: string | null): string {
  const date = parseDateOnly(value);
  if (!date) {
    return "-";
  }
  return `${DAY_NAMES[date.getDay()]}, ${formatDayMonth(value)}`;
}

/** "2026-12-28" ➔ "Senin" */
export function getWeekdayName(value: string): string {
  const date = parseDateOnly(value);
  return date ? DAY_NAMES[date.getDay()] : "-";
}

/** Selisih hari kalender b - a (positif jika b setelah a) */
export function diffInDays(a: string, b: string): number {
  const start = parseDateOnly(a);
  const end = parseDateOnly(b);
  if (!start || !end) {
    return 0;
  }
  return Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
}

/** Tanggal hari ini "YYYY-MM-DD" (zona waktu lokal), atau tanggal dari `date` */
export function getTodayDateOnly(date: Date = new Date()): string {
  return formatDateOnly(date);
}

/** "2026-12-28" ➔ "2026-12" */
export function toMonthKey(value: string): string {
  return value.slice(0, 7);
}

/** "2026-12" ➔ "Desember 2026" */
export function getMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

/** "2026-12" ➔ "Des" */
export function getMonthShortLabel(monthKey: string): string {
  const month = Number(monthKey.split("-")[1]);
  return MONTH_SHORT[month - 1];
}

/** "2026-12" + (-1) ➔ "2026-11" */
export function shiftMonthKey(monthKey: string, delta: number): string {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(year, month - 1 + delta, 1);
  return formatDateOnly(date).slice(0, 7);
}

/** "2026-12" ➔ "2026-12-01" */
export function getMonthStart(monthKey: string): string {
  return `${monthKey}-01`;
}

/** "2026-12" ➔ "2026-12-31" */
export function getMonthEnd(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  return formatDateOnly(new Date(year, month, 0));
}

/** Apakah tanggal "YYYY-MM-DD" berada di bulan monthKey */
export function isInMonth(value: string | null | undefined, monthKey: string) {
  return Boolean(value && parseDateOnly(value) && value.startsWith(monthKey));
}

/** Daftar N bulan terakhir berakhir di monthKey (urut lama ➔ baru) */
export function getRecentMonthKeys(monthKey: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) =>
    shiftMonthKey(monthKey, index - (count - 1)),
  );
}

/** "2026-12-28" ➔ "Senin, 28 Desember 2026" */
export function formatLongDate(value?: string | null): string {
  const date = parseDateOnly(value);
  if (!date) {
    return "-";
  }
  return `${DAY_NAMES[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}
