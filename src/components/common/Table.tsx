// src/components/common/Table.tsx
import type { KeyboardEvent } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Inbox } from "lucide-react";
import type {
  TableCellProps,
  TableEmptyRowProps,
  TableHeadProps,
  TableProps,
  TableRowProps,
} from "@/types/components/common/commonTypes";

export function Table({ children, className = "", ...props }: TableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
      <table
        className={`w-full text-left text-xs text-slate-700 ${className}`}
        {...props}>
        {children}
      </table>
    </div>
  );
}

export function TableHeader({ children }: { children: React.ReactNode }) {
  return (
    <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-black uppercase text-slate-500 select-none">
      {children}
    </thead>
  );
}

export function TableBody({ children }: { children: React.ReactNode }) {
  return <tbody className="divide-y divide-slate-100">{children}</tbody>;
}

export function TableRow({
  children,
  className = "",
  clickable = false,
  onClick,
  onKeyDown,
  tabIndex,
  role,
  ...props
}: TableRowProps) {
  const isClickable = Boolean(clickable || onClick);

  const handleKeyDown = (e: KeyboardEvent<HTMLTableRowElement>) => {
    onKeyDown?.(e);
    if (!isClickable || e.defaultPrevented) {
      return;
    }
    // Abaikan jika fokus sedang berada di tombol/input anak di dalam cell
    if (e.target !== e.currentTarget) {
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.currentTarget.click();
    }
  };

  const interactiveClasses = isClickable
    ? "cursor-pointer hover:bg-blue-50/50 active:bg-blue-50/80 focus:outline-none focus-visible:bg-blue-50/60"
    : "hover:bg-slate-50/80";

  // Hanya background yang dianimasikan: `transition` biasa ikut menganimasikan
  // border-color, sehingga garis divide-y berkedip gelap saat baris diurutkan ulang
  return (
    <tr
      onClick={onClick}
      onKeyDown={handleKeyDown}
      tabIndex={isClickable ? (tabIndex ?? 0) : tabIndex}
      role={isClickable ? (role ?? "button") : role}
      className={`transition-[background-color] font-medium ${interactiveClasses} ${className}`}
      {...props}>
      {children}
    </tr>
  );
}

export function TableHead({
  children,
  className = "",
  sortable = false,
  sortDirection = null,
  onSort,
  ...props
}: TableHeadProps) {
  const ariaSort =
    sortDirection === "asc"
      ? "ascending"
      : sortDirection === "desc"
        ? "descending"
        : sortable
          ? "none"
          : undefined;

  const SortIcon =
    sortDirection === "asc"
      ? ArrowUp
      : sortDirection === "desc"
        ? ArrowDown
        : ArrowUpDown;

  return (
    <th
      aria-sort={ariaSort}
      className={`py-3 px-3.5 font-black ${className}`}
      {...props}>
      {sortable ? (
        <button
          type="button"
          onClick={onSort}
          className={`inline-flex items-center gap-1.5 font-black uppercase text-left transition cursor-pointer ${
            sortDirection
              ? "text-slate-900"
              : "text-slate-500 hover:text-slate-800"
          }`}>
          <span>{children}</span>
          <SortIcon
            size={13}
            className={
              sortDirection
                ? "text-red-600 shrink-0"
                : "text-slate-400 shrink-0"
            }
          />
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export function TableCell({
  children,
  className = "text-[10px]",
  ...props
}: TableCellProps) {
  return (
    <td className={`py-3.5 px-3.5 ${className}`} {...props}>
      {children}
    </td>
  );
}

export function TableEmptyRow({
  colSpan,
  message = "Tidak ada data yang sesuai.",
  description = "Coba ubah kata kunci pencarian atau reset filter aktif.",
}: TableEmptyRowProps) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="py-10 text-center">
        <div className="flex flex-col items-center justify-center gap-1.5 text-slate-400">
          <Inbox size={26} className="text-slate-300" />
          <p className="text-xs font-bold text-slate-600">{message}</p>
          {description && (
            <p className="text-[11px] text-slate-400">{description}</p>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}
