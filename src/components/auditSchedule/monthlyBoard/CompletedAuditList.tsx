// src/components/auditSchedule/monthlyBoard/CompletedAuditList.tsx
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Card } from "@/components/common";
import type { MonthlyAuditRow } from "@/types/TireAuditScheduleView";
import { formatDayMonth } from "@/utils/dateLabels";

interface CompletedAuditListProps {
  rows: MonthlyAuditRow[];
  /** Terbuka sejak awal (mis. saat memilih tanggal di kalender) */
  defaultOpen?: boolean;
}

/** Daftar "Sudah selesai" yang bisa dibuka/tutup */
export default function CompletedAuditList({
  rows,
  defaultOpen = false,
}: CompletedAuditListProps) {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);
  const ToggleIcon = isOpen ? ChevronUp : ChevronDown;

  return (
    <Card className="overflow-hidden p-0!">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        disabled={rows.length === 0}
        className="flex min-h-[52px] w-full cursor-pointer items-center justify-between px-[18px] text-[15px] font-extrabold text-emerald-700 disabled:cursor-default"
      >
        Sudah selesai ({rows.length})
        {rows.length > 0 && (
          <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-slate-500">
            {isOpen ? "tutup" : "lihat"}
            <ToggleIcon size={14} />
          </span>
        )}
      </button>
      {isOpen &&
        rows.map((row) => (
          <div
            key={row.truck.id}
            className="flex items-center justify-between border-t border-slate-100 px-[18px] py-3 text-sm"
          >
            <span>
              <strong className="text-slate-900">{row.truck.unitCode}</strong>{" "}
              <span className="text-slate-500">{row.truck.plateNumber}</span>
            </span>
            <span className="text-right">
              <span className="font-bold text-emerald-700">
                Selesai {formatDayMonth(row.completedAt)}
              </span>
              {row.daysDelay > 0 && (
                <span className="block text-xs font-semibold text-amber-700">
                  terlambat {row.daysDelay} hari
                </span>
              )}
            </span>
          </div>
        ))}
    </Card>
  );
}
