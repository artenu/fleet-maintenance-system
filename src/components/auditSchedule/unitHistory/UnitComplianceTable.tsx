// src/components/auditSchedule/unitHistory/UnitComplianceTable.tsx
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
import {
  CURRENT_AUDIT_STYLES,
  MONTH_STATUS_STYLES,
} from "@/constants/auditSchedule";
import type { UnitAuditCompliance } from "@/types/TireAuditScheduleView";
import { getMonthLabel, getMonthShortLabel } from "@/utils/dateLabels";
import MonthStatusSquare from "./MonthStatusSquare";
import OnTimeRateBar from "./OnTimeRateBar";
import { formatDelayDays, getCurrentAuditSubText } from "./unitHistoryText";

interface UnitComplianceTableProps {
  rows: UnitAuditCompliance[];
  monthKeys: string[];
  onOpenDetail: (truckId: string) => void;
}

function CurrentAuditCell({ item }: { item: UnitAuditCompliance }) {
  const style = CURRENT_AUDIT_STYLES[item.currentState];
  return (
    <div className="flex flex-col items-start gap-1">
      <span
        className={`rounded-md px-2 py-0.5 text-xs font-extrabold ${style.className}`}>
        {style.label}
      </span>
      <span className="text-xs text-slate-500">
        {getCurrentAuditSubText(item)}
      </span>
    </div>
  );
}

/** Tabel kepatuhan audit per truk, baris bisa diklik untuk riwayat lengkap */
export default function UnitComplianceTable({
  rows,
  monthKeys,
  onOpenDetail,
}: UnitComplianceTableProps) {
  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="px-5!">Truk</TableHead>
          <TableHead>Tepat waktu</TableHead>
          <TableHead>
            <span className="block">{monthKeys.length} bulan terakhir</span>
            <span className="mt-0.5 flex gap-1.5 text-[10px] tracking-normal">
              {monthKeys.map((key) => (
                <span key={key} className="w-[22px] text-center">
                  {getMonthShortLabel(key)}
                </span>
              ))}
            </span>
          </TableHead>
          <TableHead>Dispensasi</TableHead>
          <TableHead>Rata-rata telat</TableHead>
          <TableHead>Bulan ini</TableHead>
          <TableHead className="w-8" />
        </tr>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && (
          <TableEmptyRow colSpan={7} message="Tidak ada truk yang cocok." />
        )}
        {rows.map((item) => (
          <TableRow
            key={item.truck.id}
            onClick={() => onOpenDetail(item.truck.id)}
            title="Klik untuk lihat riwayat audit truk"
            className="h-[72px]">
            <TableCell className="px-5!">
              <strong className="block text-base font-extrabold text-slate-900">
                {item.truck.unitCode}
              </strong>
              <span className="text-xs text-slate-500">
                {item.truck.plateNumber}
              </span>
            </TableCell>
            <TableCell>
              <OnTimeRateBar
                percent={item.onTimeRatePercent}
                tier={item.tier}
              />
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1.5">
                {item.months.map((entry) => (
                  <MonthStatusSquare
                    key={entry.monthKey}
                    status={entry.status}
                    title={`${getMonthLabel(entry.monthKey)}: ${MONTH_STATUS_STYLES[entry.status].label}`}
                  />
                ))}
              </div>
            </TableCell>
            <TableCell className="text-sm text-slate-700">
              {item.dispensationCount}×
            </TableCell>
            <TableCell className="text-sm text-slate-700">
              {formatDelayDays(item.avgDelayDays)}
            </TableCell>
            <TableCell>
              <CurrentAuditCell item={item} />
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
