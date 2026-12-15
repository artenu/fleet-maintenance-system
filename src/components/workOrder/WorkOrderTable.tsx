// src/components/workOrder/WorkOrderTable.tsx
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
import type { WorkOrderDto } from "@/types/apiDtos";
import { formatRupiah } from "@/utils/sparepart";
import { formatDateTime } from "@/utils/vehicleInspection";
import { WORK_ORDER_STATUS, getClosedAt } from "@/utils/workOrder";

interface WorkOrderTableProps {
  orders: WorkOrderDto[];
  showCosts: boolean;
  onSelect: (order: WorkOrderDto) => void;
}

/** Daftar SPK: unit, keluhan, sparepart, dan biaya (hanya role yang boleh melihat harga) */
export default function WorkOrderTable({
  orders,
  showCosts,
  onSelect,
}: WorkOrderTableProps) {
  return (
    <Table className="table-fixed">
      <TableHeader>
        <tr>
          <TableHead className="w-[17%] px-5!">SPK</TableHead>
          <TableHead className="w-[13%]">Unit</TableHead>
          <TableHead>Keluhan</TableHead>
          <TableHead className="w-[14%]">Mekanik</TableHead>
          <TableHead className="w-[10%]">Sparepart</TableHead>
          {showCosts && <TableHead className="w-[13%]">Total biaya</TableHead>}
          <TableHead className="w-[15%]">Status</TableHead>
          <TableHead className="w-12" />
        </tr>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow
            key={order.id}
            onClick={() => onSelect(order)}
            className="h-[60px]">
            <TableCell className="px-5!">
              <strong className="block text-sm font-extrabold text-slate-900">
                {order.workOrderNumber}
              </strong>
              <span className="text-xs text-slate-500">
                {formatDateTime(order.openedAt)}
              </span>
            </TableCell>
            <TableCell>
              <span className="block text-sm font-semibold text-slate-900">
                {order.unit.code}
              </span>
              {order.unit.plateNumber && (
                <span className="text-xs text-slate-500">
                  {order.unit.plateNumber}
                </span>
              )}
            </TableCell>
            <TableCell>
              <span className="block truncate text-sm text-slate-700">
                {order.complaint}
              </span>
            </TableCell>
            <TableCell className="text-sm text-slate-700">
              {order.mechanicName ?? "-"}
            </TableCell>
            <TableCell className="text-sm text-slate-700">
              {order.items.length > 0 ? `${order.items.length} barang` : "-"}
            </TableCell>
            {showCosts && (
              <TableCell className="text-sm font-semibold text-slate-900">
                {order.status === "COMPLETED"
                  ? formatRupiah(order.totalCost)
                  : "-"}
              </TableCell>
            )}
            <TableCell>
              <StatusBadge style={WORK_ORDER_STATUS[order.status]} />
              {getClosedAt(order) && (
                <span className="mt-1 block text-xs text-slate-500">
                  {formatDateTime(getClosedAt(order))}
                </span>
              )}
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
