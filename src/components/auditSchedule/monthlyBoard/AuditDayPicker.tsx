// src/components/auditSchedule/monthlyBoard/AuditDayPicker.tsx
import { Button, DateInput } from "@/components/common";
import { getPlannableDays } from "@/utils/auditSchedule";

interface AuditDayPickerProps {
  today: string;
  dueDate: string;
  plannedDate: string | null;
  onPick: (date: string | null) => void;
  onCancel: () => void;
}

/** Pilihan hari audit cepat (hari ini s/d batas audit) */
export default function AuditDayPicker({
  today,
  dueDate,
  plannedDate,
  onPick,
  onCancel,
}: AuditDayPickerProps) {
  const days = getPlannableDays(today, dueDate);

  return (
    <div className="flex w-full flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
      <span className="mr-1 text-sm font-semibold text-slate-700">
        Audit hari apa?
      </span>
      {days.map((day) => (
        <Button
          key={day.date}
          variant={day.date === plannedDate ? "secondary" : "outline"}
          size="sm"
          onClick={() => onPick(day.date)}
        >
          {day.label}
        </Button>
      ))}
      <div className="w-40">
        <DateInput
          aria-label="Tanggal lain"
          min={today}
          max={dueDate}
          value={plannedDate ?? ""}
          onChange={(e) => {
            if (e.target.value) {
              onPick(e.target.value);
            }
          }}
          className="py-1.5!"
        />
      </div>
      {plannedDate && (
        <Button variant="ghost" size="sm" onClick={() => onPick(null)}>
          Hapus jadwal
        </Button>
      )}
      <Button variant="ghost" size="sm" onClick={onCancel}>
        Batal
      </Button>
    </div>
  );
}
