// src/hooks/apiData/useFleetDataSource.ts
// Sumber data halaman redesign: mock (default) atau BE jika VITE_USE_API=true
import { useMemo } from "react";
import { USE_API_DATA, type ApiError } from "@/lib/api-client";
import {
  useAllTireEventsQuery,
  useAllTiresQuery,
  useFleetDashboardQuery,
} from "@/hooks/queries";
import type { LatestVehicleInspection } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";
import type { MonthlyAuditRow } from "@/types/TireAuditScheduleView";
import type {
  ChassisTrailerAsset,
  TireAsset,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import { buildFleetSnapshot } from "@/utils/apiAdapters";

export interface MockFleetData {
  truckList: TruckFleetTireItem[];
  chassisList: ChassisTrailerAsset[];
  warehouseTires: TireAsset[];
  lifecycleRecords: TireLifecycleRecord[];
}

export interface FleetDataSource extends MockFleetData {
  isApi: boolean;
  isLoading: boolean;
  error: ApiError | null;
  retry: () => void;
  inspections?: LatestVehicleInspection[]; // undefined = pakai mock BAP
  auditRows?: Map<string, MonthlyAuditRow>; // undefined = hitung dari mock
}

export function useFleetDataSource(mock: MockFleetData): FleetDataSource {
  const dashboard = useFleetDashboardQuery(USE_API_DATA);
  const tires = useAllTiresQuery({ enabled: USE_API_DATA });
  const events = useAllTireEventsQuery({ enabled: USE_API_DATA });

  const snapshot = useMemo(() => {
    if (!dashboard.data || !tires.data || !events.data) {
      return null;
    }
    return buildFleetSnapshot(dashboard.data, tires.data, events.data);
  }, [dashboard.data, tires.data, events.data]);

  if (!USE_API_DATA) {
    return {
      ...mock,
      isApi: false,
      isLoading: false,
      error: null,
      retry: () => undefined,
    };
  }

  const retry = () => {
    void dashboard.refetch();
    void tires.refetch();
    void events.refetch();
  };
  return {
    truckList: snapshot?.truckList ?? [],
    chassisList: snapshot?.chassisList ?? [],
    warehouseTires: snapshot?.warehouseTires ?? [],
    lifecycleRecords: snapshot?.lifecycleRecords ?? [],
    inspections: snapshot?.inspections ?? [],
    auditRows: snapshot?.auditRows ?? new Map(),
    isApi: true,
    isLoading:
      snapshot === null && !dashboard.error && !tires.error && !events.error,
    error: dashboard.error ?? tires.error ?? events.error ?? null,
    retry,
  };
}
