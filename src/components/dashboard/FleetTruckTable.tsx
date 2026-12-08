// src/components/dashboard/FleetTruckTable.tsx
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
import type { FleetTruckRow } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import { formatKm } from "@/utils/tireDetail";
import {
  getAuditCellText,
  getBapCellText,
  TEXT_TONE_CLASSES,
  type ToneText,
} from "@/utils/dashboard";
import ReadinessBadge from "./ReadinessBadge";
import TireHealthBar from "./TireHealthBar";

interface FleetTruckTableProps {
  rows: FleetTruckRow[];
  today: string;
  onOpenTruck: (truckId: string) => void;
}

function ToneCell({ value }: { value: ToneText }) {
  return (
    <TableCell
      className={`text-sm ${TEXT_TONE_CLASSES[value.tone]} ${value.tone === "danger" ? "font-bold" : ""}`}
    >
      {value.text}
    </TableCell>
  );
}

/** Tabel "Semua truk": klik baris untuk detail truk */
export default function FleetTruckTable({
  rows,
  today,
  onOpenTruck,
}: FleetTruckTableProps) {
  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="px-5!">Truk</TableHead>
          <TableHead>Status hari ini</TableHead>
          <TableHead>Ban terpasang</TableHead>
          <TableHead>BAP terakhir</TableHead>
          <TableHead>Audit bulan ini</TableHead>
          <TableHead>Odometer</TableHead>
          <TableHead className="w-8" />
        </tr>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && (
          <TableEmptyRow colSpan={7} message="Tidak ada truk yang cocok." />
        )}
        {rows.map((row) => (
          <TableRow
            key={row.truck.id}
            onClick={() => onOpenTruck(row.truck.id)}
            title="Klik untuk lihat detail truk"
            className="h-[68px]"
          >
            <TableCell className="px-5!">
              <strong className="block text-base font-extrabold text-slate-900">
                {row.truck.unitCode}
              </strong>
              <span className="text-xs text-slate-500">
                {row.truck.plateNumber}
              </span>
            </TableCell>
            <TableCell>
              <div className="flex flex-col items-start gap-1">
                <ReadinessBadge status={row.readiness.status} />
                {row.readiness.reason && (
                  <span className="text-xs text-slate-500">
                    {row.readiness.reason}
                  </span>
                )}
              </div>
            </TableCell>
            <TableCell>
              <TireHealthBar tires={row.tires} />
            </TableCell>
            <ToneCell value={getBapCellText(row.bap)} />
            <ToneCell value={getAuditCellText(row.audit, today)} />
            <TableCell className="text-sm text-slate-700">
              {formatKm(row.truck.currentOdometer)}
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
