// src/utils/vehicleInspection/bapDocument.ts
// Dokumen cetak BAP (A4): 14 tools, 50 komponen, 2 aki, temuan, dan tanda tangan
import type {
  BapDocument,
  BapDocumentRow,
  BatterySlotData,
  PhysicalCheckItem,
} from "@/types/VehicleInspection";
import { escapeHtml, openPrintDocument } from "@/utils/print";
import { CONDITION_LABEL } from "./labels";

const SECTION_TITLES: Record<PhysicalCheckItem["section"], string> = {
  FRONT: "Wajah depan",
  RIGHT_SIDE: "Sisi kanan (supir)",
  LEFT_SIDE: "Sisi kiri (kenek)",
  CABIN: "Kabin & interior",
  LIGHTS: "Lampu & kelistrikan",
  CHASSIS: "Sasis & gandar",
};

const STYLE = `
@page{size:A4;margin:11mm}
*{box-sizing:border-box}
body{font-family:Arial,Helvetica,sans-serif;color:#0f172a;margin:0 auto;max-width:190mm;font-size:10px;line-height:1.3}
h1{font-size:16px;margin:0}h2{font-size:11px;margin:12px 0 4px}
header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #0f172a;padding-bottom:6px}
header div:last-child{text-align:right}
table{width:100%;border-collapse:collapse}
th,td{border:1px solid #94a3b8;padding:2px 5px;text-align:left;vertical-align:top}
th{background:#f1f5f9}td.c,th.c{text-align:center;width:62px}td.n{width:20px;text-align:right}
tr.bad td{background:#fef2f2;font-weight:bold}tr{break-inside:avoid}
small{color:#475569}
.info{display:grid;grid-template-columns:repeat(4,1fr);gap:6px 12px;margin-top:8px}
.columns{columns:2;column-gap:10px}.group{break-inside:avoid;margin-bottom:8px}
.group th{font-size:10px}.verdict{border:2px solid #0f172a;padding:6px 10px;margin-top:10px;font-size:12px}
.closing{break-inside:avoid}.sign{display:flex;gap:16px;margin-top:12px;text-align:center}
.sign div{flex:1;border:1px solid #94a3b8;padding:6px;height:96px;display:flex;flex-direction:column;justify-content:space-between}
.photo{max-height:58mm;max-width:100%;border:1px solid #94a3b8}
button{margin:12px 0;padding:8px 14px;font-size:13px}
@media print{button{display:none}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}`;

const orDash = (value: string): string => escapeHtml(value.trim() || "-");

const conditionText = (condition: BapDocumentRow["condition"]): string =>
  condition ? CONDITION_LABEL[condition] : "";

const isFinding = (row: BapDocumentRow): boolean =>
  row.condition !== null && row.condition !== "B";

function checkRows(rows: BapDocumentRow[], firstNumber: number): string {
  return rows
    .map(
      (row, index) => `<tr${isFinding(row) ? ' class="bad"' : ""}>
<td class="n">${firstNumber + index}</td>
<td>${escapeHtml(row.name)}${row.notes ? `<br><small>${escapeHtml(row.notes)}</small>` : ""}</td>
<td class="c">${conditionText(row.condition)}</td></tr>`,
    )
    .join("");
}

function checkTable(
  title: string,
  rows: BapDocumentRow[],
  firstNumber: number,
): string {
  return `<div class="group"><table><thead><tr><th colspan="2">${escapeHtml(title)}</th><th class="c">Kondisi</th></tr></thead><tbody>${checkRows(rows, firstNumber)}</tbody></table></div>`;
}

/** Nomor 1–50 berlanjut antar bagian, sama seperti di aplikasi */
function componentTables(components: BapDocument["components"]): string {
  return (Object.keys(SECTION_TITLES) as PhysicalCheckItem["section"][])
    .map((section) =>
      checkTable(
        SECTION_TITLES[section],
        components.filter((row) => row.section === section),
        components.findIndex((row) => row.section === section) + 1,
      ),
    )
    .join("");
}

function batteryRow(label: string, slot: BatterySlotData | undefined): string {
  const isBad = slot?.condition && slot.condition !== "B";
  return `<tr${isBad ? ' class="bad"' : ""}><td>${label}</td><td>${escapeHtml(slot?.brand ?? "")}</td><td>${escapeHtml(slot?.serialNumber ?? "")}</td><td class="c">${conditionText(slot?.condition ?? null)}</td><td>${escapeHtml(slot?.notes ?? "")}</td></tr>`;
}

function chainText(isLocked: boolean | null | undefined): string {
  if (isLocked === null || isLocked === undefined) {
    return "";
  }
  return isLocked ? "Tergembok & dirantai" : "BELUM DIGEMBOK";
}

function batteryTable(battery: BapDocument["battery"]): string {
  const notes = battery?.notes ? ` · ${escapeHtml(battery.notes)}` : "";
  return `<table><thead><tr><th>Aki</th><th>Merk</th><th>Nomor seri</th><th class="c">Kondisi</th><th>Catatan</th></tr></thead><tbody>
${batteryRow("Aki 1", battery?.battery1)}${batteryRow("Aki 2", battery?.battery2)}
<tr><td>Kotak aki</td><td colspan="4">${escapeHtml(chainText(battery?.caseLockedWithChain))}${notes}</td></tr></tbody></table>`;
}

function signature(caption: string, name: string): string {
  const who = name.trim()
    ? escapeHtml(name)
    : "(..............................)";
  return `<div><span>${caption}</span><b>${who}</b></div>`;
}

const info = (label: string, value: string): string =>
  `<div><small>${label}</small><br><b>${orDash(value)}</b></div>`;

export function buildBapHtml(bap: BapDocument, companyName: string): string {
  return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>${escapeHtml(bap.number)}</title><style>${STYLE}</style></head><body>
<button onclick="window.print()">Cetak / simpan PDF</button>
<header><div><h1>BERITA ACARA PEMERIKSAAN UNIT</h1>${escapeHtml(companyName)}</div>
<div><b>${escapeHtml(bap.number)}</b><br>${escapeHtml(bap.statusText)}</div></header>
<div class="info">
${info("Unit truk", bap.unit)}${info("Sasis", bap.chassis)}${info("Waktu inspeksi", bap.inspectedAt)}${info("Odometer", bap.odometer)}
${info("Supir", bap.driverName)}${info("Petugas pemeriksa", bap.inspectorName)}${info("Lokasi", bap.location)}
</div>
<div class="verdict">Hasil: <b>${escapeHtml(bap.fitnessText)}</b></div>
<h2>1. Tools &amp; dokumen (${bap.tools.length} item)</h2>
${checkTable("Item", bap.tools, 1)}
<h2>2. Komponen fisik (${bap.components.length} item)</h2>
<div class="columns">${componentTables(bap.components)}</div>
<div class="closing"><h2>3. Aki 24V</h2>${batteryTable(bap.battery)}</div>
<div class="closing"><h2>Catatan</h2><div>${orDash(bap.overallNotes)}</div></div>
<div class="closing">
${bap.photoUrl ? `<h2>Foto supir di depan unit</h2><img class="photo" src="${escapeHtml(bap.photoUrl)}" alt="Foto supir di depan unit">` : ""}
<div class="sign">${signature("Pengemudi (supir)", bap.driverName)}${signature("Petugas pemeriksa", bap.inspectorName)}${signature("Kepala Mekanik", bap.headMechanicName)}</div></div>
</body></html>`;
}

/** Buka dokumen BAP di tab baru; false = popup diblokir */
export function openBapDocument(
  bap: BapDocument,
  companyName: string,
): boolean {
  return openPrintDocument(buildBapHtml(bap, companyName));
}
