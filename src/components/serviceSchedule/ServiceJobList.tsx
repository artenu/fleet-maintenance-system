// src/components/serviceSchedule/ServiceJobList.tsx
import type { ReactNode } from "react";
import { StatusBadge } from "@/components/sparepart";
import type { ServiceDueDto } from "@/types/apiDtos";
import { formatDayMonthYear } from "@/utils/dateLabels";
import { SERVICE_STATUS, formatQty } from "@/utils/sparepart";
import { describeDue, describeInterval, describeNext, formatKm } from "./serviceText";

interface ServiceJobListProps {
  jobs: ServiceDueDto[];
  /** Kolom kiri opsional, mis. checkbox di form Catat servis */
  renderLeading?: (job: ServiceDueDto) => ReactNode;
  /** Kolom kanan opsional, mis. jumlah barang */
  renderTrailing?: (job: ServiceDueDto) => ReactNode;
}

/** Daftar pekerjaan servis satu truk + sasisnya */
export default function ServiceJobList({ jobs, renderLeading, renderTrailing }: ServiceJobListProps) {
  return (
    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
      {jobs.map((job) => (
        <li key={`${job.plan.id}-${job.unitId}`} className="flex items-center gap-4 px-4 py-3">
          {renderLeading?.(job)}
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="flex items-center gap-2">
              <strong className="text-sm text-slate-900">{job.plan.name}</strong>
              {job.plan.target === "CHASSIS" && <span className="text-xs text-slate-500">sasis {job.unitCode}</span>}
            </span>
            <span className="text-xs text-slate-500">
              {formatQty(job.plan.standardQuantity, job.plan.item.unit)} {job.plan.item.name} · {describeInterval(job)}
            </span>
            <span className="text-xs text-slate-500">
              {job.lastDone
                ? `Terakhir ${formatDayMonthYear(job.lastDone.date)} di ${formatKm(job.lastDone.odometerKm)}`
                : "Belum ada catatan"}
              {describeNext(job) ? ` · ${describeNext(job)}` : ""}
            </span>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <StatusBadge style={SERVICE_STATUS[job.status]} />
            <span
              className={`text-xs ${job.status === "OVERDUE" ? "font-bold text-red-700" : "text-slate-500"}`}>
              {describeDue(job)}
            </span>
            {!job.stockSufficient && <span className="text-xs font-bold text-red-700">Stok barang kurang</span>}
          </div>
          {renderTrailing?.(job)}
        </li>
      ))}
    </ul>
  );
}
