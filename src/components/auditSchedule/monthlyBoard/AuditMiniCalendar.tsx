// src/components/auditSchedule/monthlyBoard/AuditMiniCalendar.tsx
import { useCallback, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useDismiss } from "@/hooks/common";
import { Button, Card } from "@/components/common";
import MonthPickerPopover from "./MonthPickerPopover";
import { formatDateOnly } from "@/utils/auditSchedule";
import { formatWeekdayDayMonth, getMonthLabel } from "@/utils/dateLabels";

interface AuditMiniCalendarProps {
  monthKey: string;
  today: string;
  dueDate: string;
  plannedDates: Set<string>;
  completedDates: Set<string>;
  selectedDay: string | null;
  onSelectDay: (date: string) => void;
  canGoNext: boolean;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  currentMonthKey: string;
  onOpenMonth: (monthKey: string) => void;
}

interface CalendarCell {
  date: string;
  day: number;
  inMonth: boolean;
}

const WEEKDAY_HEADERS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

/** Grid kalender Senin-pertama, lengkap dengan hari bulan sebelum/sesudah */
function buildCalendarCells(monthKey: string): CalendarCell[] {
  const [year, month] = monthKey.split("-").map(Number);
  const first = new Date(year, month - 1, 1);
  const leading = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();
  const totalCells = Math.ceil((leading + daysInMonth) / 7) * 7;

  return Array.from({ length: totalCells }, (_, index) => {
    const date = new Date(year, month - 1, 1 + index - leading);
    return {
      date: formatDateOnly(date),
      day: date.getDate(),
      inMonth: date.getMonth() === month - 1,
    };
  });
}

function getCellClassName(
  cell: CalendarCell,
  isDue: boolean,
  isToday: boolean,
  isSelected: boolean,
): string {
  if (isSelected) {
    return "bg-slate-900 text-white";
  }
  if (isDue) {
    return "bg-amber-100 text-amber-800";
  }
  if (isToday) {
    return "bg-slate-200 text-slate-900";
  }
  return cell.inMonth ? "text-slate-700" : "text-slate-300";
}

/** Kalender kecil: klik tanggal untuk melihat audit hari itu (dijadwalkan & selesai) */
export default function AuditMiniCalendar({
  monthKey,
  today,
  dueDate,
  plannedDates,
  completedDates,
  selectedDay,
  onSelectDay,
  canGoNext,
  onPrevMonth,
  onNextMonth,
  currentMonthKey,
  onOpenMonth,
}: AuditMiniCalendarProps) {
  const cells = buildCalendarCells(monthKey);
  const [isPickerOpen, setIsPickerOpen] = useState<boolean>(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  const closePicker = useCallback(() => setIsPickerOpen(false), []);
  useDismiss(pickerRef, isPickerOpen, closePicker);

  const handlePickMonth = (key: string) => {
    onOpenMonth(key);
    setIsPickerOpen(false);
  };

  return (
    <Card className="flex w-80 shrink-0 flex-col gap-3 p-4!">
      <div
        ref={pickerRef}
        className="relative flex items-center justify-between"
      >
        <Button
          variant="ghost"
          size="sm"
          icon={ChevronLeft}
          onClick={onPrevMonth}
          aria-label="Bulan sebelumnya"
          className="h-8 w-8 p-0!"
        />
        <button
          type="button"
          onClick={() => setIsPickerOpen((prev) => !prev)}
          aria-expanded={isPickerOpen}
          aria-haspopup="dialog"
          title="Pilih bulan"
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[15px] font-extrabold text-slate-900 hover:bg-slate-100"
        >
          {getMonthLabel(monthKey)}
          <ChevronDown
            size={14}
            className={`text-slate-500 transition ${isPickerOpen ? "rotate-180" : ""}`}
          />
        </button>
        <Button
          variant="ghost"
          size="sm"
          icon={ChevronRight}
          onClick={onNextMonth}
          disabled={!canGoNext}
          aria-label="Bulan berikutnya"
          className="h-8 w-8 p-0!"
        />
        {isPickerOpen && (
          <MonthPickerPopover
            monthKey={monthKey}
            maxMonthKey={currentMonthKey}
            onSelect={handlePickMonth}
          />
        )}
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {WEEKDAY_HEADERS.map((name) => (
          <span
            key={name}
            className="py-1 text-center text-[11px] font-bold text-slate-500"
          >
            {name}
          </span>
        ))}
        {cells.map((cell) => {
          const hasPlan = cell.inMonth && plannedDates.has(cell.date);
          const hasDone = cell.inMonth && completedDates.has(cell.date);
          const isSelected = selectedDay === cell.date;
          const className = getCellClassName(
            cell,
            cell.date === dueDate,
            cell.date === today,
            isSelected,
          );
          return (
            <button
              key={cell.date}
              type="button"
              disabled={!cell.inMonth}
              onClick={() => onSelectDay(cell.date)}
              aria-pressed={isSelected}
              title={
                cell.inMonth
                  ? `Lihat audit ${formatWeekdayDayMonth(cell.date)}`
                  : undefined
              }
              className={`flex h-[42px] flex-col items-center justify-center gap-0.5 rounded-lg text-[13px] transition ${className} ${
                cell.inMonth
                  ? "cursor-pointer hover:ring-2 hover:ring-slate-300"
                  : "cursor-default"
              } ${hasPlan || hasDone ? "font-extrabold" : "font-medium"}`}
            >
              <span>{cell.day}</span>
              <span className="flex h-[5px] gap-0.5">
                {hasPlan && (
                  <span
                    className={`h-[5px] w-[5px] rounded-full ${isSelected ? "bg-white" : "bg-slate-900"}`}
                  />
                )}
                {hasDone && (
                  <span className="h-[5px] w-[5px] rounded-full bg-emerald-500" />
                )}
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-col gap-1.5 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
        <span className="flex items-center gap-2">
          <span className="h-[7px] w-[7px] rounded-full bg-slate-900" />
          Ada truk dijadwalkan
        </span>
        <span className="flex items-center gap-2">
          <span className="h-[7px] w-[7px] rounded-full bg-emerald-500" />
          Ada audit selesai
        </span>
        <span className="text-slate-500">
          Klik tanggal untuk melihat auditnya.
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded bg-amber-100" />
          Batas akhir audit
        </span>
      </div>
    </Card>
  );
}
