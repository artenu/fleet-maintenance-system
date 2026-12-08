// src/components/analyticsCPK/tireAnalyticsTable/TireAnalyticsFilters.tsx
import { ArrowUpDown, Filter } from "lucide-react";
import { Select } from "@/components/forms";
import {
  CPK_SORT_OPTIONS,
  CPK_TIER_FILTER_OPTIONS,
} from "@/constants/analyticsCPK";
import type {
  AnalyticsSortBy,
  TireAnalyticsFiltersProps,
} from "@/types/TireAnalyticsView";

/**
 * Kontrol filter tier dan pengurutan untuk tabel analitik performa merk & CPK
 */
export default function TireAnalyticsFilters({
  tierFilter,
  onTierFilterChange,
  sortBy,
  onSortByChange,
}: TireAnalyticsFiltersProps) {
  return (
    <>
      <div className="w-44">
        <Select
          icon={Filter}
          value={tierFilter}
          onChange={(e) => onTierFilterChange(e.target.value)}
          options={CPK_TIER_FILTER_OPTIONS}
        />
      </div>

      <div className="w-56">
        <Select
          icon={ArrowUpDown}
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value as AnalyticsSortBy)}
          options={CPK_SORT_OPTIONS}
        />
      </div>
    </>
  );
}
