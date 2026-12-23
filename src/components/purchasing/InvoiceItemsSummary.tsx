// src/components/purchasing/InvoiceItemsSummary.tsx
import { Spinner, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/common";
import { usePurchaseOrderQuery } from "@/hooks/queries";
import type { SupplierInvoiceDto } from "@/types/apiDtos";
import { formatQty, formatRupiah, sumPaidItems, toPaidItemRows } from "@/utils/sparepart";

interface InvoiceItemsSummaryProps {
  invoice: SupplierInvoiceDto;
}

/** Barang yang dibayar: barang PO yang sudah diterima gudang, harga sesuai PO */
export default function InvoiceItemsSummary({ invoice }: InvoiceItemsSummaryProps) {
  const order = usePurchaseOrderQuery(invoice.purchaseOrder.id);

  if (order.isLoading) {
    return <Spinner />;
  }
  if (!order.data) {
    return <p className="text-xs text-slate-500">Rincian barang {invoice.purchaseOrder.poNumber} gagal dimuat.</p>;
  }

  const rows = toPaidItemRows(order.data);
  const receivedValue = sumPaidItems(rows);
  const hasOtherInvoices = Math.abs(receivedValue - Number(invoice.totalAmount)) > 1;

  return (
    <section className="space-y-2">
      <h3 className="text-sm font-extrabold text-slate-900">
        Barang yang dibayar · {invoice.purchaseOrder.poNumber}
      </h3>
      <Table>
        <TableHeader>
          <tr>
            <TableHead>Barang</TableHead>
            <TableHead>Diterima</TableHead>
            <TableHead className="text-right">Harga satuan</TableHead>
            <TableHead className="text-right">Nilai</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>
                <span className="block text-sm font-bold text-slate-900">{row.name}</span>
                {row.serials.length > 0 && <span className="text-xs text-slate-500">{row.serials.join(", ")}</span>}
              </TableCell>
              <TableCell className="text-sm text-slate-700">
                {formatQty(row.receivedQuantity, row.unit)}
                {row.receivedQuantity < row.orderedQuantity && (
                  <span className="block text-xs text-slate-500">dari {formatQty(row.orderedQuantity, row.unit)}</span>
                )}
              </TableCell>
              <TableCell className="text-right text-sm text-slate-700">{formatRupiah(row.netUnitPrice)}</TableCell>
              <TableCell className="text-right text-sm font-bold text-slate-900">{formatRupiah(row.value)}</TableCell>
            </TableRow>
          ))}
          <TableRow>
            <TableCell colSpan={3} className="text-right text-sm font-bold text-slate-700">
              Nilai barang diterima (termasuk PPN)
            </TableCell>
            <TableCell className="text-right text-sm font-extrabold text-slate-900">{formatRupiah(receivedValue)}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
      {hasOtherInvoices && (
        <p className="text-xs text-slate-500">
          Tagihan {invoice.invoiceNumber} senilai {formatRupiah(invoice.totalAmount)}. PO ini punya lebih dari satu tagihan atau
          tagihannya berbeda dari nilai barang diterima.
        </p>
      )}
    </section>
  );
}
