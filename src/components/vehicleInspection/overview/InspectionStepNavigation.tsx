// src/components/vehicleInspection/overview/InspectionStepNavigation.tsx
import { Button } from "@/components/common";
import { INSPECTION_TABS } from "@/constants/vehicleInspection/vehicleInspectionConstants";
import type { InspectionStepNavigationProps } from "@/types/VehicleInspection";

/**
 * Tombol navigasi Kembali / Lanjut antar langkah form inspeksi BAP
 */
export default function InspectionStepNavigation({
  activeTab,
  onSelectTab,
}: InspectionStepNavigationProps) {
  const currentTabIndex = INSPECTION_TABS.findIndex(
    (tab) => tab.id === activeTab,
  );
  const prevTab =
    currentTabIndex > 0 ? INSPECTION_TABS[currentTabIndex - 1] : null;
  const nextTab =
    currentTabIndex < INSPECTION_TABS.length - 1
      ? INSPECTION_TABS[currentTabIndex + 1]
      : null;

  return (
    <div className="flex items-center justify-between pt-2">
      {prevTab ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onSelectTab(prevTab.id)}
          className="text-xs font-bold">
          ← Kembali ke {prevTab.label}
        </Button>
      ) : (
        <div />
      )}

      {nextTab && (
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => onSelectTab(nextTab.id)}
          className="text-xs font-bold text-white">
          Lanjut ke {nextTab.label} →
        </Button>
      )}
    </div>
  );
}
