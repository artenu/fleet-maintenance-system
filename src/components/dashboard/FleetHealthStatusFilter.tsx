// src/components/dashboard/fleetHealthTable/FleetHealthStatusFilters.tsx
import { Button } from "@/components/common";
import type {
  FleetFilterTab,
  FleetHealthSummaryStats,
} from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import { FLEET_FILTER_TABS } from "@/constants/dashboard/fleetHealthTableConstants";

interface FleetHealthStatusFiltersProps {
  statusFilter: FleetFilterTab;
  onStatusFilterChange: (status: FleetFilterTab) => void;
  stats: FleetHealthSummaryStats;
}

export default function FleetHealthStatusFilters({
  statusFilter,
  onStatusFilterChange,
  stats,
}: FleetHealthStatusFiltersProps) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
      {FLEET_FILTER_TABS.map((tab) => {
        const isActive = statusFilter === tab.id;
        return (
          <Button
            key={tab.id}
            variant={isActive ? tab.activeVariant : tab.inactiveVariant}
            size="sm"
            onClick={() => onStatusFilterChange(tab.id)}
            className={`shrink-0 ${isActive ? "" : tab.inactiveClassName}`}>
            {tab.getLabel(stats)}
          </Button>
        );
      })}
    </div>
  );
}
