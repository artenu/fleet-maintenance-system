// src/hooks/analytics/useTireAnalytics.ts
// State filter halaman Analitik CPK; perhitungannya di utils/analyticsCPK
import { useMemo, useState } from "react";
import type {
  AnalyticsSortBy,
  TireAnalyticsViewProps,
  TruckCostSortBy,
} from "@/types/TireAnalyticsView";
import {
  buildBrandAnalytics,
  buildMetrics,
  buildTruckCosts,
  selectBrands,
  selectTrucks,
} from "@/utils/analyticsCPK";

export function useTireAnalytics({
  truckList,
  records,
}: TireAnalyticsViewProps) {
  const [activeTab, setActiveTab] = useState<"brand" | "truck">("brand");
  const [tierFilter, setTierFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<AnalyticsSortBy>("CPK_ASC");
  const [searchTerm, setSearchTerm] = useState("");
  const [truckSearchTerm, setTruckSearchTerm] = useState("");
  const [truckSortBy, setTruckSortBy] = useState<TruckCostSortBy>("COST_DESC");

  const brands = useMemo(() => buildBrandAnalytics(records), [records]);
  const trucks = useMemo(
    () => buildTruckCosts(truckList, records),
    [truckList, records],
  );
  const metrics = useMemo(
    () => buildMetrics(records, brands, trucks),
    [records, brands, trucks],
  );
  const analyticsList = useMemo(
    () => selectBrands(brands, searchTerm, tierFilter, sortBy),
    [brands, searchTerm, tierFilter, sortBy],
  );
  const truckRankings = useMemo(
    () => selectTrucks(trucks, truckSearchTerm, truckSortBy),
    [trucks, truckSearchTerm, truckSortBy],
  );

  return {
    activeTab,
    setActiveTab,
    searchTerm,
    setSearchTerm,
    tierFilter,
    setTierFilter,
    sortBy,
    setSortBy,
    analyticsList,
    truckSearchTerm,
    setTruckSearchTerm,
    truckSortBy,
    setTruckSortBy,
    truckRankings,
    metrics,
  };
}
