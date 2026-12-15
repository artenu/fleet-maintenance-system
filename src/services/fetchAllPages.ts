// src/services/fetchAllPages.ts
// Ambil semua halaman list BE (limit maks. 100 per halaman, Artenu v2.3 §8.4)
import type { PaginatedResult } from "@/types/api";

export const MAX_PAGE_LIMIT = 100;
const MAX_PAGES = 50; // pengaman: maks. 5.000 baris

export async function fetchAllPages<T>(
  fetchPage: (page: number, limit: number) => Promise<PaginatedResult<T>>,
): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const result = await fetchPage(page, MAX_PAGE_LIMIT);
    items.push(...result.items);
    if (items.length >= result.meta.total || result.items.length === 0) {
      break;
    }
  }
  return items;
}
