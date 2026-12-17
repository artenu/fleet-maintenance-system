// src/types/common/commonTypes.ts
import type { ReactNode, ButtonHTMLAttributes, HTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";

// ================= 1. BUTTON =================
export type ButtonVariant =
  | "primary"
  | "secondary"
  | "danger"
  | "success"
  | "warning"
  | "outline"
  | "ghost";

export type ButtonSize = "xs" | "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  iconPosition?: "left" | "right";
  isLoading?: boolean;
}

export interface SegmentedOption<T extends string> {
  value: T;
  /** Nama lengkap, tampil sebagai tooltip dan dibaca screen reader */
  label: string;
  /** Teks pendek di tombol; default = value */
  shortLabel?: string;
  /** Warna tombol saat dipilih */
  variant?: ButtonVariant;
}

/** Satu aksi di ActionMenu (tombol ⋯) */
export interface ActionMenuItem {
  label: string;
  /** Keterangan kecil di bawah label */
  detail?: string;
  /** true = pilihan yang sedang dipakai (diberi tanda centang) */
  isSelected?: boolean;
  onSelect: () => void;
  tone?: "default" | "danger";
}

// ================= 2. BADGE =================
export type BadgeVariant =
  | "neutral"
  | "success"
  | "danger"
  | "warning"
  | "info"
  | "purple";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  variant?: BadgeVariant;
  icon?: LucideIcon;
  pulse?: boolean;
  className?: string;
}

// ================= 3. CARD =================
export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

// ================= 9. STAT CARD (KPI) =================
export type StatCardVariant =
  | "default"
  | "success"
  | "danger"
  | "info"
  | "warning"
  | "purple";

export interface StatCardProps {
  title: string;
  value: string | number;
  subValue?: string;
  subtitle?: ReactNode;
  icon: LucideIcon;
  variant?: StatCardVariant;
}

// ================= 10. TOAST NOTIFICATION =================

export interface ToastMessage {
  id: string;
  type: "success" | "warning" | "info";
  title: string;
  description?: string;
}

export interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

// Tambahkan di src/types/common/commonTypes.ts (di bawah tipe yang sudah ada)
import type { TdHTMLAttributes, ThHTMLAttributes } from "react";

// ================= 10. MODAL =================
export type ModalSize = "sm" | "md" | "lg" | "xl" | "2xl" | "full";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: ModalSize;
  closeOnOverlayClick?: boolean;
}

// ================= 11. TABLE =================
export type SortDirection = "asc" | "desc";

export interface TableProps extends HTMLAttributes<HTMLTableElement> {
  children: ReactNode;
  className?: string;
}

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  children: ReactNode;
  className?: string;
  clickable?: boolean;
}

export interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  children?: ReactNode;
  className?: string;
}

export interface TableHeadProps extends ThHTMLAttributes<HTMLTableCellElement> {
  children?: ReactNode;
  className?: string;
  sortable?: boolean;
  sortDirection?: SortDirection | null;
  onSort?: () => void;
}

export interface TableEmptyRowProps {
  colSpan: number;
  message?: string;
  description?: string;
}

export interface TableToolbarProps {
  title?: ReactNode;
  description?: ReactNode;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export interface TablePaginationProps {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
  onPageChange: (nextPage: number) => void;
  onLimitChange?: (nextLimit: number) => void;
  limitOptions?: number[];
  itemLabel?: string;
}

// ================= 12. SPINNER =================
export type SpinnerSize = "sm" | "md" | "lg" | "xl";
export type SpinnerVariant = "primary" | "white" | "slate" | "emerald";

export interface SpinnerProps {
  size?: SpinnerSize;
  variant?: SpinnerVariant;
  text?: string;
  className?: string;
  fullPage?: boolean;
}

// Re-export types from forms directory for backward compatibility
export type * from "../forms/formsTypes";
