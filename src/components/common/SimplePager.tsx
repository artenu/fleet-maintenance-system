// src/components/common/SimplePager.tsx
import Button from "./Button";

interface SimplePagerProps {
  page: number;
  pageSize: number;
  total: number;
  itemLabel: string;
  onPageChange: (page: number) => void;
}

/** Paginasi sederhana: "Menampilkan 8 dari 48 ban" + ‹ Sebelumnya / Berikutnya › */
export default function SimplePager({
  page,
  pageSize,
  total,
  itemLabel,
  onPageChange,
}: SimplePagerProps) {
  const shown = Math.min(page * pageSize, total) - (page - 1) * pageSize;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-500">
        Menampilkan {Math.max(0, shown)} dari {total} {itemLabel}
      </span>
      <span className="flex gap-2">
        <Button
          variant="outline"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}>
          ‹ Sebelumnya
        </Button>
        <Button
          variant="outline"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}>
          Berikutnya ›
        </Button>
      </span>
    </div>
  );
}
