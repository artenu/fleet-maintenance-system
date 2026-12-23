// src/components/common/Tabs.tsx
import type { BadgeVariant } from "@/types/components/common/commonTypes";
import Badge from "./Badge";

/** Angka kecil di samping label tab; disembunyikan kalau 0 */
export interface TabCount {
  value: number;
  /** Arti angkanya, tampil sebagai tooltip, mis. "perlu disetujui" */
  title: string;
  variant?: BadgeVariant;
}

export interface TabItem<T extends string> {
  id: T;
  label: string;
  counts?: TabCount[];
}

interface TabsProps<T extends string> {
  items: TabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  className?: string;
}

function TabCounts({ counts }: { counts: TabCount[] }) {
  const visible = counts.filter((count) => count.value > 0);
  return (
    <>
      {visible.map((count) => (
        <Badge
          key={count.title}
          variant={count.variant ?? "neutral"}
          title={`${count.value} ${count.title}`}
          aria-label={`${count.value} ${count.title}`}
          className="normal-case tracking-normal">
          {count.value} {count.title}
        </Badge>
      ))}
    </>
  );
}

/** Tab garis bawah; label satu baris, angka penting sebagai badge kecil */
export default function Tabs<T extends string>({
  items,
  activeId,
  onChange,
  className = "",
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={`flex gap-6 overflow-x-auto border-b border-slate-200 ${className}`}>
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={`-mb-px flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap border-b-[3px] px-0.5 py-3 text-[15px] font-extrabold transition ${
              isActive
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}>
            {item.label}
            {item.counts && <TabCounts counts={item.counts} />}
          </button>
        );
      })}
    </div>
  );
}
