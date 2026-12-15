// src/components/vehicleInspection/history/BapDefectList.tsx
import type { VehicleInspectionDto } from "@/types/apiDtos";
import {
  CONDITION_LABEL,
  getBapDefects,
  getBatteryIssues,
} from "@/utils/vehicleInspection";

/** Item BAP yang tidak baik + masalah aki */
export default function BapDefectList({
  inspection,
}: {
  inspection: VehicleInspectionDto;
}) {
  const defects = getBapDefects(inspection.items);
  const batteryIssues = getBatteryIssues(inspection.battery);
  if (defects.length === 0 && batteryIssues.length === 0) {
    return (
      <p className="text-sm text-slate-600">
        Tidak ada temuan. Semua item dan aki dalam kondisi baik.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
      {defects.map((item) => (
        <li key={item.itemCode} className="px-4 py-2.5 text-sm">
          <span className="flex justify-between gap-4">
            <strong className="text-slate-900">{item.itemLabel}</strong>
            <span className="shrink-0 font-semibold text-amber-700">
              {CONDITION_LABEL[item.condition]}
            </span>
          </span>
          {item.notes && <span className="text-slate-500">{item.notes}</span>}
        </li>
      ))}
      {batteryIssues.map((issue) => (
        <li
          key={issue}
          className="px-4 py-2.5 text-sm font-semibold text-slate-900">
          {issue}
        </li>
      ))}
    </ul>
  );
}
