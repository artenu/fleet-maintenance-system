// src/components/auditSchedule/monthlyBoard/AuditMonthHeader.tsx
import { CalendarCheck } from "lucide-react";
import { Button } from "@/components/common";
import { formatWeekdayDayMonth, getMonthLabel } from "@/utils/dateLabels";

interface AuditMonthHeaderProps {
  monthKey: string;
  isCurrentMonth: boolean;
  onGoToCurrentMonth: () => void;
  doneCount: number;
  totalCount: number;
  monthDueDate: string;
  daysToMonthDue: number;
}

function getDueCountdownText(daysToDue: number): string {
  if (daysToDue === 0) {
    return "hari ini";
  }
  if (daysToDue === 1) {
    return "besok";
  }
  return `${daysToDue} hari lagi`;
}

/** Judul "Audit <Bulan Tahun>" + satu kalimat ringkasan (ganti bulan lewat kalender kecil) */
export default function AuditMonthHeader({
  monthKey,
  isCurrentMonth,
  onGoToCurrentMonth,
  doneCount,
  totalCount,
  monthDueDate,
  daysToMonthDue,
}: AuditMonthHeaderProps) {
  return (
    <header className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Audit {getMonthLabel(monthKey)}
        </h1>
        {!isCurrentMonth && (
          <Button
            variant="outline"
            size="sm"
            icon={CalendarCheck}
            onClick={onGoToCurrentMonth}
          >
            Bulan ini
          </Button>
        )}
      </div>
      <p className="text-[15px] text-slate-600">
        <strong className="text-slate-900">
          {doneCount} dari {totalCount} truk
        </strong>{" "}
        sudah selesai.{" "}
        {isCurrentMonth ? (
          <>
            Batas akhir{" "}
            <strong className="text-amber-700">
              {formatWeekdayDayMonth(monthDueDate)} (
              {getDueCountdownText(daysToMonthDue)})
            </strong>
            .
          </>
        ) : (
          <>Periode ini sudah ditutup.</>
        )}
      </p>
    </header>
  );
}
