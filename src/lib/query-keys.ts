// src/lib/query-keys.ts
// Centralized TanStack Query key factory per FMS module (Artenu v2.3 Section 5.4)
import { type ListQueryParams } from "@/types/api";

export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    me: () => [...queryKeys.auth.all, "me"] as const,
  },
  vehicles: {
    all: ["vehicles"] as const,
    lists: () => [...queryKeys.vehicles.all, "list"] as const,
    list: (filters?: ListQueryParams) =>
      [...queryKeys.vehicles.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.vehicles.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.vehicles.details(), id] as const,
  },
  chassis: {
    all: ["chassis"] as const,
    lists: () => [...queryKeys.chassis.all, "list"] as const,
    list: (filters?: ListQueryParams) =>
      [...queryKeys.chassis.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.chassis.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.chassis.details(), id] as const,
  },
  tires: {
    all: ["tires"] as const,
    lists: () => [...queryKeys.tires.all, "list"] as const,
    list: (filters?: ListQueryParams) =>
      [...queryKeys.tires.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.tires.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.tires.details(), id] as const,
    lifecycle: (id: string) =>
      [...queryKeys.tires.all, "lifecycle", id] as const,
    mutations: (filters?: ListQueryParams) =>
      [...queryKeys.tires.all, "mutations", filters ?? {}] as const,
  },
  tireInspections: {
    all: ["tire-inspections"] as const,
    lists: () => [...queryKeys.tireInspections.all, "list"] as const,
    list: (filters?: ListQueryParams) =>
      [...queryKeys.tireInspections.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.tireInspections.all, "detail"] as const,
    detail: (id: string) =>
      [...queryKeys.tireInspections.details(), id] as const,
  },
  vehicleInspections: {
    all: ["vehicle-inspections"] as const,
    lists: () => [...queryKeys.vehicleInspections.all, "list"] as const,
    list: (filters?: ListQueryParams) =>
      [...queryKeys.vehicleInspections.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.vehicleInspections.all, "detail"] as const,
    detail: (id: string) =>
      [...queryKeys.vehicleInspections.details(), id] as const,
  },
  monthlyAudits: {
    all: ["monthly-audits"] as const,
    lists: () => [...queryKeys.monthlyAudits.all, "list"] as const,
    list: (filters?: ListQueryParams) =>
      [...queryKeys.monthlyAudits.lists(), filters ?? {}] as const,
    complianceHistory: (filters?: ListQueryParams) =>
      [
        ...queryKeys.monthlyAudits.all,
        "compliance-history",
        filters ?? {},
      ] as const,
  },
  spareparts: {
    all: ["spareparts"] as const,
    lists: () => [...queryKeys.spareparts.all, "list"] as const,
    list: (filters?: ListQueryParams) =>
      [...queryKeys.spareparts.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.spareparts.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.spareparts.details(), id] as const,
  },
  fleetHealth: {
    all: ["fleet-health"] as const,
    summary: (filters?: ListQueryParams) =>
      [...queryKeys.fleetHealth.all, "summary", filters ?? {}] as const,
    analytics: (filters?: ListQueryParams) =>
      [...queryKeys.fleetHealth.all, "analytics", filters ?? {}] as const,
  },
} as const;
