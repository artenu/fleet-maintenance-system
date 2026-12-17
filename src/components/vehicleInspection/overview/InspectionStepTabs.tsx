// src/components/vehicleInspection/overview/InspectionStepTabs.tsx
import { CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/common";
import { INSPECTION_TABS } from "@/constants/vehicleInspection/vehicleInspectionConstants";
import type { InspectionStepTabsProps } from "@/types/VehicleInspection";

/**
 * Navigasi stepper 5 langkah formulir BAP surveyor
 */
export default function InspectionStepTabs({
  activeTab,
  gaps,
  onSelectTab,
}: InspectionStepTabsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
      {INSPECTION_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        const hasGap = gaps.some((gap) => gap.tab === tab.id);

        return (
          <Button
            key={tab.id}
            variant={isActive ? "secondary" : "outline"}
            size="sm"
            onClick={() => onSelectTab(tab.id)}
            className={`py-4 justify-start text-left w-full transition-all ${
              isActive ? "bg-blue-600!" : "bg-white"
            }`}>
            <div
              className={`grid h-7 w-7 place-items-center rounded-lg text-xs font-black shrink-0 ${
                isActive
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}>
              <Icon size={14} />
            </div>
            <div className="min-w-0">
              <span
                className={`block text-[10px] font-bold uppercase tracking-wider ${
                  isActive ? "text-blue-100" : "text-slate-400"
                }`}>
                Langkah {tab.step}
              </span>
              <span className="block text-xs font-bold truncate">
                {tab.label}
              </span>
            </div>
            <span
              role="img"
              aria-label={hasGap ? "Belum lengkap" : "Lengkap"}
              title={hasGap ? "Belum lengkap" : "Lengkap"}
              className={`ml-auto shrink-0 ${isActive ? "text-white" : hasGap ? "text-slate-300" : "text-emerald-600"}`}>
              {hasGap ? <Circle size={15} /> : <CheckCircle2 size={15} />}
            </span>
          </Button>
        );
      })}
    </div>
  );
}
