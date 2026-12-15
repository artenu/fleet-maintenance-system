// src/components/serviceSchedule/ServiceFleetTable.tsx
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
import { StatusBadge } from "@/components/sparepart";
import type { FleetServiceStatusDto } from "@/types/apiDtos";
import { SERVICE_STATUS } from "@/utils/sparepart";
import { describeDue, formatKm } from "./serviceText";

interface ServiceFleetTableProps {
  rigs: FleetServiceStatusDto[];
  onSelect: (rig: FleetServiceStatusDto) => void;
}

function UrgentJob({ rig }: { rig: FleetServiceStatusDto }) {
  const due = rig.items.find((item) => item.status === "OVERDUE" || item.status === "DUE_SOON");
  if (!due) {
    return <span className="text-sm text-slate-500">Tidak ada yang jatuh tempo</span>;
  }
  const more = rig.summary.overdueCount + rig.summary.dueSoonCount - 1;
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-sm font-bold text-slate-900">
        {due.plan.name}
        {due.plan.target === "CHASSIS" ? " (sasis)" : ""}
      </span>
      <span className={`text-xs ${due.status === "OVERDUE" ? "font-bold text-red-700" : "text-amber-700"}`}>
        {describeDue(due)}
        {more > 0 ? ` · +${more} pekerjaan lain` : ""}
      </span>
    </div>
  );
}

function StockCell({ rig }: { rig: FleetServiceStatusDto }) {
  const due = rig.items.filter((item) => item.status === "OVERDUE" || item.status === "DUE_SOON");
  if (due.length === 0) {
    return <span className="text-sm text-slate-400">—</span>;
  }
  const short = due.filter((item) => !item.stockSufficient);
  return short.length === 0 ? (
    <span className="text-sm font-bold text-emerald-700">Cukup</span>
  ) : (
    <span className="text-sm font-bold text-red-700">
      Kurang: {short.map((item) => item.plan.item.name).join(", ")}
    </span>
  );
}

/** Satu baris per truk; yang terlambat di atas */
export default function ServiceFleetTable({ rigs, onSelect }: ServiceFleetTableProps) {
  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="px-5!">Truk</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Paling mendesak</TableHead>
          <TableHead>Stok barang</TableHead>
          <TableHead className="w-8" />
        </tr>
      </TableHeader>
      <TableBody>
        {rigs.length === 0 && <TableEmptyRow colSpan={5} message="Tidak ada truk yang cocok." />}
        {rigs.map((rig) => (
          <TableRow key={rig.vehicle.id} onClick={() => onSelect(rig)} className="h-[68px]">
            <TableCell className="px-5!">
              <strong className="block text-[15px] font-extrabold text-slate-900">{rig.vehicle.unitCode}</strong>
              <span className="text-xs text-slate-500">
                {rig.vehicle.plateNumber} · {formatKm(rig.currentKm)}
                {rig.chassis ? ` · sasis ${rig.chassis.chassisCode}` : ""}
              </span>
            </TableCell>
            <TableCell>
              <div className="flex flex-col items-start gap-1">
                <StatusBadge style={SERVICE_STATUS[rig.status]} />
                {rig.summary.noRecordCount > 0 && (
                  <span className="text-xs text-slate-500">{rig.summary.noRecordCount} belum ada catatan</span>
                )}
              </div>
            </TableCell>
            <TableCell>
              <UrgentJob rig={rig} />
            </TableCell>
            <TableCell>
              <StockCell rig={rig} />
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
