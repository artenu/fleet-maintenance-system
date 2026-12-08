// src/components/tireHistory/MutationLegend.tsx

const LEGEND_ITEMS = [
  {
    label: "posisi asal",
    className: "border border-dashed border-amber-500 bg-amber-50",
  },
  { label: "posisi baru", className: "bg-slate-900" },
  { label: "bertukar posisi", className: "bg-violet-600" },
];

/** Keterangan warna diagram posisi */
export default function MutationLegend() {
  return (
    <div className="flex flex-wrap gap-5 text-xs text-slate-600">
      {LEGEND_ITEMS.map((item) => (
        <span key={item.label} className="flex items-center gap-2">
          <span className={`h-[18px] w-7 rounded-md ${item.className}`} />
          {item.label}
        </span>
      ))}
    </div>
  );
}
