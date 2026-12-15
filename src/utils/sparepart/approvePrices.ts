// src/utils/sparepart/approvePrices.ts
// Harga per baris PO saat Finance memeriksa & menyetujui
import type { PriceBasisDto, PurchaseOrderDto } from "@/types/apiDtos";
import { lineTotal, sumBy } from "./purchaseMath";

export interface LinePrice {
  priceBasis: PriceBasisDto;
  listPrice: number;
  discountPercent: number;
  discountAmount: number;
  taxPercent: number;
  saveToPriceList: boolean;
}

export type LinePrices = Record<string, LinePrice>;

/** Isi awal dari daftar harga; Finance mengubah jika harga penawaran berbeda */
export function initialLinePrices(order: PurchaseOrderDto): LinePrices {
  return Object.fromEntries(
    order.items.map((line) => {
      const listed = line.priceListPrice;
      return [
        line.id,
        {
          priceBasis: "PER_UNIT",
          listPrice: listed ? Number(listed.listPrice) : 0,
          discountPercent: listed?.discountPercent ?? 0,
          discountAmount: listed ? Number(listed.discountAmount) : 0,
          taxPercent: listed?.taxPercent ?? 11,
          saveToPriceList: false,
        },
      ];
    }),
  );
}

/** Ganti cara bayar vulkanisir; angka harga ikut dikonversi supaya totalnya tetap */
export function switchPriceBasis(price: LinePrice, basis: PriceBasisDto, quantity: number): Partial<LinePrice> {
  if (basis === price.priceBasis) {
    return {};
  }
  const factor = basis === "PER_BATCH" ? quantity : 1 / quantity;
  return {
    priceBasis: basis,
    listPrice: Math.round(price.listPrice * factor),
    discountAmount: Math.round(price.discountAmount * factor),
    saveToPriceList: false,
  };
}

export function orderTotal(order: PurchaseOrderDto, prices: LinePrices): number {
  return sumBy(order.items, (line) => {
    const price = prices[line.id];
    return price ? lineTotal(price, line.quantity) : 0;
  });
}
