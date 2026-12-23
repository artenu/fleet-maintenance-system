// src/components/sparepart/PurchaseOrderTable.tsx
import { ChevronRight, PackageCheck } from "lucide-react";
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
import type { PurchaseOrderDto } from "@/types/apiDtos";
import { formatDayMonth, formatDayMonthYear } from "@/utils/dateLabels";
import { PO_STATUS, describeDelivery, formatRupiah, isAwaitingInvoice } from "@/utils/sparepart";
import StatusBadge from "./StatusBadge";

interface PurchaseOrderTableProps {
  orders: PurchaseOrderDto[];
  showPrices: boolean;
  onSelect: (order: PurchaseOrderDto) => void;
  /** Gudang: tombol Terima barang untuk PO yang menunggu barang */
  onReceive?: (order: PurchaseOrderDto) => void;
}

const AWAITING = new Set(["APPROVED", "PARTIALLY_RECEIVED"]);

function itemSummary(order: PurchaseOrderDto): string {
  const names = order.items.map((line) => line.item.name);
  return names.length <= 2 ? names.join(", ") : `${names.slice(0, 2).join(", ")} +${names.length - 2}`;
}

function DeliveryCell({ order }: { order: PurchaseOrderDto }) {
  const note = describeDelivery(order);
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-sm font-bold text-slate-900">{formatDayMonthYear(order.requestedDeliveryDate)}</span>
      {note && (
        <span className={`text-xs ${order.isLate ? "font-bold text-red-700" : "text-slate-500"}`}>
          {order.isLate ? "⚠ " : ""}
          {note}
        </span>
      )}
    </div>
  );
}

/** No. DO penerimaan terakhir; Finance juga melihat nilai yang belum ditagih */
function LastReceiptCell({ order, showPrices }: { order: PurchaseOrderDto; showPrices: boolean }) {
  if (!order.lastReceipt) {
    return <span className="text-xs text-slate-400">Belum ada</span>;
  }
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-sm font-bold text-slate-900">{order.lastReceipt.deliveryOrderNumber}</span>
      <span className="text-xs text-slate-500">{formatDayMonthYear(order.lastReceipt.receivedDate)}</span>
      {showPrices && isAwaitingInvoice(order) && (
        <span className="text-xs font-bold text-amber-700">
          Belum ditagih {formatRupiah(order.totals?.uninvoicedAmount ?? "0")}
        </span>
      )}
    </div>
  );
}

/** Daftar PO dengan tanggal kirim diminta; harga hanya untuk Finance */
export default function PurchaseOrderTable({ orders, showPrices, onSelect, onReceive }: PurchaseOrderTableProps) {
  const columns = 6 + (showPrices ? 1 : 0) + (onReceive ? 1 : 0);
  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="px-5!">PO</TableHead>
          <TableHead>Supplier & barang</TableHead>
          <TableHead>Kirim diminta</TableHead>
          <TableHead>DO terakhir</TableHead>
          {showPrices && <TableHead>Total</TableHead>}
          <TableHead>Status</TableHead>
          {onReceive && <TableHead />}
          <TableHead className="w-8" />
        </tr>
      </TableHeader>
      <TableBody>
        {orders.length === 0 && <TableEmptyRow colSpan={columns} message="Tidak ada PO yang cocok." />}
        {orders.map((order) => (
          <TableRow
            key={order.id}
            onClick={() => onSelect(order)}
            className={`h-[68px] ${order.isLate ? "bg-red-50/40" : ""}`}>
            <TableCell className="px-5!">
              <strong className="block text-[15px] font-extrabold text-slate-900">{order.poNumber}</strong>
              <span className="text-xs text-slate-500">
                {formatDayMonth(order.createdAt.slice(0, 10))} · {order.createdByName ?? "-"}
              </span>
            </TableCell>
            <TableCell>
              <span className="block text-sm font-bold text-slate-900">{order.supplier.name}</span>
              <span className="text-xs text-slate-500">
                {order.lineCount} barang · {itemSummary(order)}
              </span>
            </TableCell>
            <TableCell>
              <DeliveryCell order={order} />
            </TableCell>
            <TableCell>
              <LastReceiptCell order={order} showPrices={showPrices} />
            </TableCell>
            {showPrices && (
              <TableCell className="text-sm font-bold text-slate-900">
                {order.totals ? formatRupiah(order.totals.grandTotal) : <span className="font-normal text-slate-500">Belum diisi</span>}
              </TableCell>
            )}
            <TableCell>
              <StatusBadge style={PO_STATUS[order.status]} />
            </TableCell>
            {onReceive && (
              <TableCell>
                {AWAITING.has(order.status) && (
                  <Button
                    size="sm"
                    variant="outline"
                    icon={PackageCheck}
                    onClick={(event) => {
                      event.stopPropagation();
                      onReceive(order);
                    }}>
                    Terima barang
                  </Button>
                )}
              </TableCell>
            )}
            <TableCell className="text-right text-slate-400">
              <ChevronRight size={18} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
