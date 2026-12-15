// src/components/purchasing/InvoiceTable.tsx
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
import type { SupplierInvoiceDto } from "@/types/apiDtos";
import { formatDayMonthYear } from "@/utils/dateLabels";
import { DUE_STATE, INVOICE_STATUS, describeDue, formatRupiah } from "@/utils/sparepart";

interface InvoiceTableProps {
  invoices: SupplierInvoiceDto[];
  onSelect: (invoice: SupplierInvoiceDto) => void;
}

const OPEN = new Set(["UNPAID", "PARTIALLY_PAID"]);

function statusStyle(invoice: SupplierInvoiceDto) {
  if (OPEN.has(invoice.status) && invoice.dueState !== "UPCOMING" && invoice.dueState !== "PAID") {
    return DUE_STATE[invoice.dueState];
  }
  return INVOICE_STATUS[invoice.status];
}

/** Tagihan supplier: jatuh tempo dari tagihan, sisa yang harus dibayar */
export default function InvoiceTable({ invoices, onSelect }: InvoiceTableProps) {
  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="px-5!">Tagihan</TableHead>
          <TableHead>Supplier & PO</TableHead>
          <TableHead>Jatuh tempo</TableHead>
          <TableHead>Total</TableHead>
          <TableHead>Sisa</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="w-8" />
        </tr>
      </TableHeader>
      <TableBody>
        {invoices.length === 0 && <TableEmptyRow colSpan={7} message="Tidak ada tagihan yang cocok." />}
        {invoices.map((invoice) => {
          const isOverdue = invoice.dueState === "OVERDUE";
          return (
            <TableRow key={invoice.id} onClick={() => onSelect(invoice)} className={`h-[68px] ${isOverdue ? "bg-red-50/40" : ""}`}>
              <TableCell className="px-5!">
                <strong className="block text-[15px] font-extrabold text-slate-900">{invoice.invoiceNumber}</strong>
                <span className="text-xs text-slate-500">{formatDayMonthYear(invoice.invoiceDate)}</span>
              </TableCell>
              <TableCell>
                <span className="block text-sm font-bold text-slate-900">{invoice.supplier.name}</span>
                <span className="text-xs text-slate-500">{invoice.purchaseOrder.poNumber}</span>
              </TableCell>
              <TableCell>
                <span className="block text-sm font-bold text-slate-900">{formatDayMonthYear(invoice.dueDate)}</span>
                <span className={`text-xs ${isOverdue ? "font-bold text-red-700" : "text-slate-500"}`}>{describeDue(invoice)}</span>
              </TableCell>
              <TableCell className="text-sm font-bold text-slate-900">{formatRupiah(invoice.totalAmount)}</TableCell>
              <TableCell className="text-sm font-bold text-slate-900">{formatRupiah(invoice.remainingAmount)}</TableCell>
              <TableCell>
                <StatusBadge style={statusStyle(invoice)} />
              </TableCell>
              <TableCell className="text-right text-slate-400">
                <ChevronRight size={18} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
