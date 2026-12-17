// src/utils/print/printDocument.ts
// Dasar dokumen cetak A4 (PO, BAP): dibuka di tab baru, pengguna mencetak / menyimpan PDF

export const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/** false = jendela diblokir browser */
export function openPrintDocument(html: string): boolean {
  const popup = window.open("", "_blank");
  if (!popup) {
    return false;
  }
  popup.document.write(html);
  popup.document.close();
  return true;
}
