// src/components/common/TablePagination.tsx
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { TablePaginationProps } from "@/types/components/common/commonTypes";
import Button from "./Button";

type PageToken = number | "ellipsis-left" | "ellipsis-right";

/**
 * Menghitung daftar nomor halaman ringkas dengan elipsis agar tidak meluber saat halaman banyak.
 */
function getVisiblePageTokens(
  currentPage: number,
  totalPages: number,
): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const tokens: PageToken[] = [1];
  const leftSibling = Math.max(2, currentPage - 1);
  const rightSibling = Math.min(totalPages - 1, currentPage + 1);

  if (leftSibling > 2) {
    tokens.push("ellipsis-left");
  }

  for (let p = leftSibling; p <= rightSibling; p += 1) {
    tokens.push(p);
  }

  if (rightSibling < totalPages - 1) {
    tokens.push("ellipsis-right");
  }

  tokens.push(totalPages);
  return tokens;
}

/**
 * Kontrol pagination reusable (kompatibel client-side slice maupun server-side meta API).
 */
export default function TablePagination({
  page,
  limit,
  total,
  totalPages,
  onPageChange,
  onLimitChange,
  limitOptions = [10, 20, 50],
  itemLabel = "data",
}: TablePaginationProps) {
  const safeTotal = Math.max(0, total);
  const safeLimit = Math.max(1, limit);
  const computedTotalPages = Math.max(
    1,
    totalPages ?? Math.ceil(safeTotal / safeLimit),
  );
  const safePage = Math.min(Math.max(1, page), computedTotalPages);

  const startItem = safeTotal === 0 ? 0 : (safePage - 1) * safeLimit + 1;
  const endItem =
    safeTotal === 0 ? 0 : Math.min(safePage * safeLimit, safeTotal);

  const pageTokens = getVisiblePageTokens(safePage, computedTotalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
      <div className="flex flex-wrap items-center gap-3 text-slate-500">
        <span>
          Showing{" "}
          <strong className="text-slate-800 px-1">
            {startItem}–{endItem}
          </strong>{" "}
          of <strong className="text-slate-800 px-1">{safeTotal}</strong>{" "}
          {itemLabel}
        </span>

        {onLimitChange && (
          <label className="inline-flex items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500">
              Baris:
            </span>
            <select
              aria-label="Jumlah baris per halaman"
              value={safeLimit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-700 focus:border-red-500 focus:outline-none cursor-pointer">
              {limitOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          icon={ChevronLeft}
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1 || safeTotal === 0}
          aria-label="Halaman sebelumnya"
          className="h-8 w-8 p-0!"
        />

        {pageTokens.map((token) => {
          if (typeof token !== "number") {
            return (
              <span
                key={token}
                className="px-1.5 text-slate-400 font-bold select-none">
                ...
              </span>
            );
          }

          const isCurrent = token === safePage;
          return (
            <Button
              key={token}
              type="button"
              variant={isCurrent ? "primary" : "outline"}
              size="sm"
              onClick={() => onPageChange(token)}
              aria-current={isCurrent ? "page" : undefined}
              className="h-8 min-w-8 px-2! py-0!">
              {token}
            </Button>
          );
        })}

        <Button
          type="button"
          variant="outline"
          size="sm"
          icon={ChevronRight}
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= computedTotalPages || safeTotal === 0}
          aria-label="Halaman berikutnya"
          className="h-8 w-8 p-0!"
        />
      </div>
    </div>
  );
}
