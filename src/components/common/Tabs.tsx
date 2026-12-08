// src/components/common/Tabs.tsx
export interface TabItem<T extends string> {
  id: T;
  label: string;
}

interface TabsProps<T extends string> {
  items: TabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  className?: string;
}

/** Tab garis bawah sederhana (dipakai di modal detail: Timeline / Status terakhir) */
export default function Tabs<T extends string>({
  items,
  activeId,
  onChange,
  className = "",
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={`flex gap-6 border-b border-slate-200 ${className}`}>
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={`-mb-px cursor-pointer border-b-[3px] px-0.5 py-3 text-[15px] font-extrabold transition ${
              isActive
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}>
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
