// src/utils/sparepart/poDocument.ts
// Dokumen PO untuk supplier: dibuka di jendela baru lalu dicetak / disimpan PDF
import type { PurchaseOrderDto } from "@/types/apiDtos";
import { ROLE_LABELS, type UserRole } from "@/types/auth/auth";
import { formatDayMonthYear } from "@/utils/dateLabels";
import { formatPaymentTerm, formatQty, formatRupiah } from "./format";

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/** Kolom tanda tangan: nama & jabatan diambil dari pengguna yang benar-benar melakukan aksi */
function signature(caption: string, name: string | null, role: UserRole | null): string {
  const who = name ? escapeHtml(name) : "(..............................)";
  const title = role ? `<br><small>${escapeHtml(ROLE_LABELS[role])}</small>` : "";
  return `<div>${caption},<br><br><br><b>${who}</b>${title}</div>`;
}

function lineRows(order: PurchaseOrderDto): string {
  return order.items
    .map(
      (line, index) => `<tr>
        <td>${index + 1}</td>
        <td><b>${escapeHtml(line.item.name)}</b><br><small>${escapeHtml(line.item.partNumber ? `PN ${line.item.partNumber}` : line.item.itemCode)}${line.tires.length > 0 ? escapeHtml(` · Ban: ${line.tires.map((tire) => tire.serialNumber).join(", ")}`) : ""}</small></td>
        <td>${formatQty(line.quantity, line.item.unit)}</td>
        <td class="r">${formatRupiah(line.listPrice)}${line.priceBasis === "PER_BATCH" ? "<br><small>per batch</small>" : ""}</td>
        <td class="r">${line.discountPercent ? `${line.discountPercent}%` : "-"}</td>
        <td class="r">${line.taxPercent ? `${line.taxPercent}%` : "-"}</td>
        <td class="r"><b>${formatRupiah(line.lineTotal)}</b></td>
      </tr>`,
    )
    .join("");
}

export function buildPurchaseOrderHtml(order: PurchaseOrderDto, companyName: string): string {
  const totals = order.totals;
  return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>${escapeHtml(order.poNumber)}</title>
<style>
body{font-family:Arial,Helvetica,sans-serif;color:#0f172a;margin:32px;font-size:13px}
h1{font-size:22px;margin:0}table{width:100%;border-collapse:collapse;margin-top:16px}
th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left;vertical-align:top}th{background:#f1f5f9}
.r{text-align:right}.grid{display:flex;gap:24px;margin-top:16px}.grid div{flex:1}
.box{border:2px solid #0f172a;padding:10px 14px;margin-top:16px;font-size:15px}
small{color:#64748b}.sign{display:flex;justify-content:space-between;margin-top:56px}
@media print{button{display:none}}
</style></head><body>
<button onclick="window.print()">Cetak / simpan PDF</button>
<h1>PURCHASE ORDER</h1><div>${escapeHtml(companyName)}</div>
<div class="grid">
<div><small>No. PO</small><br><b>${escapeHtml(order.poNumber)}</b><br><small>Tanggal disetujui</small><br>${order.approvedAt ? formatDayMonthYear(order.approvedAt.slice(0, 10)) : "-"}</div>
<div><small>Kepada</small><br><b>${escapeHtml(order.supplier.name)}</b><br>${escapeHtml(order.supplier.address ?? "")}<br>${escapeHtml(order.supplier.phone ?? "")}</div>
<div><small>Kirim ke</small><br>${escapeHtml(order.deliveryAddress ?? companyName)}<br><small>Termin bayar</small><br>${formatPaymentTerm(order.paymentTermDays)}</div>
</div>
<div class="box">Tanggal kirim diminta: <b>${formatDayMonthYear(order.requestedDeliveryDate)}</b></div>
<table><thead><tr><th>#</th><th>Barang</th><th>Jumlah</th><th class="r">Harga</th><th class="r">Diskon</th><th class="r">PPN</th><th class="r">Total</th></tr></thead>
<tbody>${lineRows(order)}</tbody>
<tfoot>
<tr><td colspan="6" class="r">Subtotal</td><td class="r">${formatRupiah(totals?.subtotal)}</td></tr>
<tr><td colspan="6" class="r">Diskon</td><td class="r">− ${formatRupiah(totals?.discountTotal)}</td></tr>
<tr><td colspan="6" class="r">PPN</td><td class="r">${formatRupiah(totals?.taxTotal)}</td></tr>
<tr><td colspan="6" class="r"><b>Total</b></td><td class="r"><b>${formatRupiah(totals?.grandTotal)}</b></td></tr>
</tfoot></table>
<p><small>Cantumkan No. PO ini di DO (surat jalan) dan tagihan. Jika tidak bisa mengirim sesuai tanggal, kabari gudang sebelum tanggal kirim.</small></p>
${order.notes ? `<p>Catatan: ${escapeHtml(order.notes)}</p>` : ""}
<div class="sign">${signature("Dibuat oleh", order.createdByName, order.createdByRole)}${signature("Disetujui", order.approvedByName, order.approvedByRole)}${signature("Diterima supplier", null, null)}</div>
</body></html>`;
}

/** Buka dokumen PO di tab baru (pengguna mencetak atau menyimpan sebagai PDF) */
export function openPurchaseOrderDocument(order: PurchaseOrderDto, companyName: string): boolean {
  const popup = window.open("", "_blank");
  if (!popup) {
    return false;
  }
  popup.document.write(buildPurchaseOrderHtml(order, companyName));
  popup.document.close();
  return true;
}
