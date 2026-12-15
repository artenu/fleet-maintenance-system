// src/utils/sparepart/purchaseMath.ts
// Hitungan harga PO di layar (sama dengan aturan BE: diskon dulu, lalu PPN)

import type { PriceBasisDto } from "@/types/apiDtos";

export interface PriceInput {
  /** PER_BATCH: harga & diskon berlaku untuk seluruh baris (vulkanisir borongan) */
  priceBasis?: PriceBasisDto;
  listPrice: number;
  discountPercent: number;
  discountAmount: number;
  taxPercent: number;
}

const round2 = (value: number): number => Math.round(value * 100) / 100;

/** Harga bersih per satuan (atau per batch): (harga − diskon Rp − diskon %) × (1 + PPN) */
export function netUnitPrice(price: PriceInput): number {
  const discounted = Math.max(
    price.listPrice -
      price.discountAmount -
      (price.listPrice * price.discountPercent) / 100,
    0,
  );
  return round2(discounted * (1 + price.taxPercent / 100));
}

export function lineTotal(price: PriceInput, quantity: number): number {
  return price.priceBasis === "PER_BATCH" ? netUnitPrice(price) : round2(netUnitPrice(price) * quantity);
}

export function sumBy<T>(rows: T[], pick: (row: T) => number): number {
  return round2(rows.reduce((total, row) => total + pick(row), 0));
}
