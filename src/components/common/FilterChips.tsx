// src/components/common/FilterChips.tsx
export interface FilterChipItem<T extends string> {
  id: T;
  label: string;
  count?: number;
  dotClassName?: string;
}

interface FilterChipsProps<T extends string> {
  items: FilterChipItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
}

/** Chip filter satu pilihan dengan jumlah data (contoh: "Semua 8") */
export default function FilterChips<T extends string>({
  items,
  activeId,
  onChange,
}: FilterChipsProps<T>) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup">
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(item.id)}
            className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-[13px] font-bold transition ${
              isActive
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
            }`}>
            {item.dotClassName && (
              <span className={`h-2 w-2 rounded-full ${item.dotClassName}`} />
            )}
            {item.label}
            {item.count !== undefined && (
              <span
                className={`rounded-full px-1.5 text-xs ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}>
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
