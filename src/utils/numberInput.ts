// Ketikan di NumberInput: titik = pemisah ribuan, koma = desimal (format Indonesia)
import { parseThousand } from "@/utils/formatters";

const GROUPING = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/** Karakter yang dihitung untuk posisi kursor: angka dan koma desimal */
const isSignificant = (char: string): boolean => /[0-9,]/.test(char);

/** Jumlah angka/koma sebelum kursor; titik ribuan tidak dihitung karena berubah saat diformat */
export function countSignificant(text: string, caret: number): number {
  return [...text.slice(0, caret)].filter(isSignificant).length;
}

/** Posisi kursor di teks baru setelah `count` angka/koma yang sama */
export function caretAfterSignificant(text: string, count: number): number {
  if (count <= 0) {
    return 0;
  }
  let seen = 0;
  for (let index = 0; index < text.length; index += 1) {
    if (isSignificant(text[index])) {
      seen += 1;
      if (seen === count) {
        return index + 1;
      }
    }
  }
  return text.length;
}

/**
 * Rapikan ketikan: "1234567,5" ➔ "1.234.567,5". Koma dan desimal yang sedang diketik
 * ("12," atau "12,50") tetap dipertahankan, tidak hilang seperti saat diformat dari angka.
 */
export function formatNumberText(raw: string, allowDecimals: boolean): string {
  const [integerRaw = "", ...decimalParts] = allowDecimals ? raw.split(",") : [raw];
  const digits = integerRaw.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  const integer = digits === "" ? "" : GROUPING.format(Number(digits));
  if (!allowDecimals || decimalParts.length === 0) {
    return integer;
  }
  const decimals = decimalParts.join("").replace(/\D/g, "");
  return `${integer || "0"},${decimals}`;
}

export const parseNumberText = (text: string): number => parseThousand(text);
