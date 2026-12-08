// src/utils/exportCsv.ts
// Unduh data tabel sebagai file CSV yang bisa dibuka di Excel (pemisah ";" + BOM UTF-8)

export type CsvCell = string | number | null | undefined;

function escapeCell(value: CsvCell): string {
  const text = value === null || value === undefined ? "" : String(value);
  return /[";\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Susun isi CSV dari header + baris */
export function buildCsv(headers: string[], rows: CsvCell[][]): string {
  return [headers, ...rows]
    .map((row) => row.map(escapeCell).join(";"))
    .join("\r\n");
}

/** Buat file dan picu unduhan di browser */
export function downloadCsv(
  fileName: string,
  headers: string[],
  rows: CsvCell[][],
): void {
  const blob = new Blob([`\uFEFF${buildCsv(headers, rows)}`], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName.endsWith(".csv") ? fileName : `${fileName}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
