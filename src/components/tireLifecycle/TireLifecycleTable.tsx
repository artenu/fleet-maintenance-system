// src/components/tireLifecycle/TireLifecycleTable.tsx
import { getConditionText } from "@/utils/tireManagement";
import { ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableEmptyRow,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/common";
import { ConditionBar, TireLocationBadge } from "@/components/tireDetail";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";
import {
  describeEventShort,
  formatKm,
  formatRelativeDay,
  getLastChangeEvent,
  getTireAlerts,
  getTireLocationText,
} from "@/utils/tireDetail";

interface TireLifecycleTableProps {
  records: TireLifecycleRecord[];
  today: string;
  onSelectRecord: (record: TireLifecycleRecord) => void;
}

const ACTIVE_STATUSES = new Set(["MOUNTED", "WAREHOUSE", "PENDING_DISPOSAL"]);

function ConditionCell({ record }: { record: TireLifecycleRecord }) {
  if (!ACTIVE_STATUSES.has(record.currentLocationStatus)) {
    return (
      <span className="text-[13px] font-bold text-slate-500">
        {record.currentRetreadStatus}
      </span>
    );
  }
  if (record.sourceTire.conditionState) {
    return (
      <span className="text-[13px] font-bold text-amber-700">
        {getConditionText(record.sourceTire)} · {record.currentRetreadStatus}
      </span>
    );
  }
  return (
    <ConditionBar
      percent={record.lastPhysicalPercent}
      label={record.currentRetreadStatus}
    />
  );
}

function LastChangeCell({
  record,
  today,
}: {
  record: TireLifecycleRecord;
  today: string;
}) {
  const event = getLastChangeEvent(record);
  const alert = getTireAlerts(record)[0];
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-sm text-slate-900">
        {event ? describeEventShort(event) : "—"}
      </span>
      {event && (
        <span className="text-xs text-slate-500">
          {formatRelativeDay(event.eventDate, today)}
        </span>
      )}
      {alert && (
        <span
          className={`text-xs font-bold ${
            alert.level === "danger" ? "text-red-700" : "text-amber-700"
          }`}>
          ⚠ {alert.text}
        </span>
      )}
    </div>
  );
}

/** Tabel Historical Ban 5 kolom; seluruh baris membuka detail ban */
export default function TireLifecycleTable({
  records,
  today,
  onSelectRecord,
}: TireLifecycleTableProps) {
  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="px-5!">Ban</TableHead>
          <TableHead>Status sekarang</TableHead>
          <TableHead>Kondisi</TableHead>
          <TableHead>Jarak tempuh</TableHead>
          <TableHead>Perubahan terakhir</TableHead>
          <TableHead className="w-8" />
        </tr>
      </TableHeader>
      <TableBody>
        {records.length === 0 && (
          <TableEmptyRow colSpan={6} message="Tidak ada ban yang cocok." />
        )}
        {records.map((record) => (
          <TableRow
            key={record.tireId}
            onClick={() => onSelectRecord(record)}
            title="Klik untuk lihat detail ban"
            className="h-[72px]">
            <TableCell className="px-5!">
              <strong className="block text-[15px] font-extrabold text-slate-900">
                {record.serialNumber}
              </strong>
              <span className="text-xs text-slate-500">
                {record.brand} · {record.size} · buatan {record.productionYear}
              </span>
            </TableCell>
            <TableCell>
              <div className="flex flex-col items-start gap-1">
                <TireLocationBadge status={record.currentLocationStatus} />
                <span className="text-[13px] font-bold text-slate-700">
                  {getTireLocationText(record)}
                </span>
              </div>
            </TableCell>
            <TableCell>
              <ConditionCell record={record} />
            </TableCell>
            <TableCell className="whitespace-nowrap text-sm text-slate-700">
              {formatKm(record.accumulatedKm)}
            </TableCell>
            <TableCell>
              <LastChangeCell record={record} today={today} />
            </TableCell>
            <TableCell className="text-right text-slate-400">
              <ChevronRight size={18} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
