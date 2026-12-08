// src/components/auditSchedule/monthlyBoard/MonthPickerPopover.tsx
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/common";
import { getMonthShortLabel } from "@/utils/dateLabels";

interface MonthPickerPopoverProps {
  monthKey: string; // bulan yang sedang dibuka
  maxMonthKey: string; // bulan berjalan (bulan depan tidak bisa dipilih)
  onSelect: (monthKey: string) => void;
}

const MONTH_NUMBERS = Array.from({ length: 12 }, (_, i) =>
  String(i + 1).padStart(2, "0"),
);

function getMonthCellClassName(
  isSelected: boolean,
  isCurrent: boolean,
): string {
  if (isSelected) {
    return "bg-slate-900 text-white";
  }
  if (isCurrent) {
    return "bg-slate-100 text-slate-900 ring-1 ring-slate-300";
  }
  return "text-slate-700 hover:bg-slate-100";
}

/** Pilih bulan: tahun ‹ › + grid 12 bulan (bulan mendatang dinonaktifkan) */
export default function MonthPickerPopover({
  monthKey,
  maxMonthKey,
  onSelect,
}: MonthPickerPopoverProps) {
  const [year, setYear] = useState<number>(Number(monthKey.slice(0, 4)));
  const maxYear = Number(maxMonthKey.slice(0, 4));

  return (
    <div
      role="dialog"
      aria-label="Pilih bulan"
      className="absolute left-1/2 top-12 z-20 w-64 -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-3 shadow-lg"
    >
      <div className="mb-2 flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          icon={ChevronLeft}
          onClick={() => setYear((y) => y - 1)}
          aria-label="Tahun sebelumnya"
          className="h-8 w-8 p-0!"
        />
        <span className="text-sm font-extrabold text-slate-900">{year}</span>
        <Button
          variant="ghost"
          size="sm"
          icon={ChevronRight}
          onClick={() => setYear((y) => y + 1)}
          disabled={year >= maxYear}
          aria-label="Tahun berikutnya"
          className="h-8 w-8 p-0!"
        />
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {MONTH_NUMBERS.map((mm) => {
          const key = `${year}-${mm}`;
          const isFuture = key > maxMonthKey;
          return (
            <button
              key={key}
              type="button"
              disabled={isFuture}
              onClick={() => onSelect(key)}
              aria-pressed={key === monthKey}
              className={`h-9 cursor-pointer rounded-lg text-[13px] font-bold transition disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent ${getMonthCellClassName(
                key === monthKey,
                key === maxMonthKey,
              )}`}
            >
              {getMonthShortLabel(key)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
