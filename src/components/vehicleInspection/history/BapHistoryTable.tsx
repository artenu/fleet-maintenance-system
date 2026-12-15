// src/components/vehicleInspection/history/BapHistoryTable.tsx
import { ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/common";
import { StatusBadge } from "@/components/sparepart";
import type { VehicleInspectionDto } from "@/types/apiDtos";
import {
  BAP_STATUS,
  formatDateTime,
  getFitnessStyle,
} from "@/utils/vehicleInspection";

interface BapHistoryTableProps {
  inspections: VehicleInspectionDto[];
  onSelect: (inspection: VehicleInspectionDto) => void;
}

/** Daftar BAP terbaru: unit, petugas, hasil, dan status persetujuan */
export default function BapHistoryTable({
  inspections,
  onSelect,
}: BapHistoryTableProps) {
  return (
    <Table className="table-fixed">
      <TableHeader>
        <tr>
          <TableHead className="w-[22%] px-5!">BAP</TableHead>
          <TableHead>Unit</TableHead>
          <TableHead>Petugas</TableHead>
          <TableHead className="w-[22%]">Hasil</TableHead>
          <TableHead className="w-[18%]">Status</TableHead>
          <TableHead className="w-12" />
        </tr>
      </TableHeader>
      <TableBody>
        {inspections.map((bap) => (
          <TableRow
            key={bap.id}
            onClick={() => onSelect(bap)}
            className="h-[60px]">
            <TableCell className="px-5!">
              <strong className="block text-sm font-extrabold text-slate-900">
                {bap.inspectionNumber}
              </strong>
              <span className="text-xs text-slate-500">
                {formatDateTime(bap.inspectedAt)}
              </span>
            </TableCell>
            <TableCell>
              <span className="block text-sm font-semibold text-slate-900">
                {bap.vehicle.code}
              </span>
              <span className="text-xs text-slate-500">
                {bap.chassis?.code ?? "Tanpa sasis"}
              </span>
            </TableCell>
            <TableCell className="text-sm text-slate-700">
              {bap.verifierName ?? "-"}
            </TableCell>
            <TableCell>
              {bap.status === "DRAFT" ? (
                <span className="text-sm text-slate-500">Belum dikirim</span>
              ) : (
                <StatusBadge style={getFitnessStyle(bap.fitness)} />
              )}
            </TableCell>
            <TableCell>
              <StatusBadge style={BAP_STATUS[bap.status]} />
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
