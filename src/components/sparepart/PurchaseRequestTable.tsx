// src/components/sparepart/PurchaseRequestTable.tsx
import { ChevronRight, ShoppingCart } from "lucide-react";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableEmptyRow,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/common";
import type { PurchaseRequestDto } from "@/types/apiDtos";
import { formatDayMonth, formatDayMonthYear, getTodayDateOnly } from "@/utils/dateLabels";
import {
  REQUEST_STATUS,
  describeNeeded,
  isRequestInPurchasing,
  requestItemSummary,
  requestPoNumbers,
} from "@/utils/sparepart";
import StatusBadge from "./StatusBadge";

interface PurchaseRequestTableProps {
  requests: PurchaseRequestDto[];
  onSelect: (request: PurchaseRequestDto) => void;
  /** Purchasing: tombol Buat PO untuk permintaan yang masih terbuka */
  onOrder?: (request: PurchaseRequestDto) => void;
}

function StatusCell({ request }: { request: PurchaseRequestDto }) {
  const poNumbers = requestPoNumbers(request);
  return (
    <div className="flex flex-col items-start gap-1">
      <StatusBadge style={REQUEST_STATUS[request.status]} />
      {request.status === "REJECTED" && request.statusReason && (
        <span className="line-clamp-2 text-xs text-rose-700">{request.statusReason}</span>
      )}
      {poNumbers.length > 0 && <span className="text-xs text-slate-500">{poNumbers.join(", ")}</span>}
    </div>
  );
}

/** Daftar permintaan pembelian gudang: barang, tanggal dibutuhkan, status & PO */
export default function PurchaseRequestTable({ requests, onSelect, onOrder }: PurchaseRequestTableProps) {
  const today = getTodayDateOnly();
  const columns = 5 + (onOrder ? 1 : 0);
  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="px-5!">Permintaan</TableHead>
          <TableHead>Barang</TableHead>
          <TableHead>Dibutuhkan</TableHead>
          <TableHead>Status</TableHead>
          {onOrder && <TableHead />}
          <TableHead className="w-8" />
        </tr>
      </TableHeader>
      <TableBody>
        {requests.length === 0 && <TableEmptyRow colSpan={columns} message="Tidak ada permintaan yang cocok." />}
        {requests.map((request) => {
          const late = describeNeeded(request, today);
          return (
            <TableRow
              key={request.id}
              onClick={() => onSelect(request)}
              className={`h-[68px] ${late ? "bg-red-50/40" : ""}`}>
              <TableCell className="px-5!">
                <strong className="block text-[15px] font-extrabold text-slate-900">{request.requestNumber}</strong>
                <span className="text-xs text-slate-500">
                  {formatDayMonth((request.submittedAt ?? request.createdAt).slice(0, 10))} · {request.createdByName ?? "-"}
                </span>
              </TableCell>
              <TableCell>
                <span className="block text-sm font-bold text-slate-900">{requestItemSummary(request)}</span>
                <span className="text-xs text-slate-500">
                  {request.lineCount} barang
                  {request.orderedLineCount > 0 && request.orderedLineCount < request.lineCount
                    ? ` · ${request.orderedLineCount} sudah di-PO`
                    : ""}
                </span>
              </TableCell>
              <TableCell>
                <span className="block text-sm font-bold text-slate-900">{formatDayMonthYear(request.neededDate)}</span>
                {late && <span className="text-xs font-bold text-red-700">⚠ {late}</span>}
              </TableCell>
              <TableCell>
                <StatusCell request={request} />
              </TableCell>
              {onOrder && (
                <TableCell>
                  {isRequestInPurchasing(request.status) && (
                    <Button
                      variant="primary"
                      size="sm"
                      icon={ShoppingCart}
                      className="whitespace-nowrap"
                      onClick={(event) => {
                        event.stopPropagation();
                        onOrder(request);
                      }}>
                      {request.status === "PARTIALLY_ORDERED" ? "Lanjutkan PO" : "Buat PO"}
                    </Button>
                  )}
                </TableCell>
              )}
              <TableCell>
                <ChevronRight size={16} className="text-slate-400" />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
