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
  atms: {
    all: ["atms"] as const,
    status: () => [...queryKeys.atms.all, "status"] as const,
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
    allRecords: () => [...queryKeys.tires.all, "all-records"] as const,
    allEvents: () => [...queryKeys.tires.all, "all-events"] as const,
    brands: () => [...queryKeys.tires.all, "brands"] as const,
    latestInspection: (tireId: string) =>
      [...queryKeys.tires.all, "latest-inspection", tireId] as const,
    byStatus: (status: string) =>
      [...queryKeys.tires.all, "by-status", status] as const,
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
    activity: (id: string) =>
      [...queryKeys.vehicleInspections.all, "activity", id] as const,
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
    month: (period: string) =>
      [...queryKeys.monthlyAudits.all, "month", period] as const,
    compliance: (months: number) =>
      [...queryKeys.monthlyAudits.all, "compliance", months] as const,
  },
  spareparts: {
    all: ["spareparts"] as const,
    lists: () => [...queryKeys.spareparts.all, "list"] as const,
    list: (filters?: ListQueryParams) =>
      [...queryKeys.spareparts.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.spareparts.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.spareparts.details(), id] as const,
  },
  inventory: {
    all: ["inventory"] as const,
    items: () => [...queryKeys.inventory.all, "items"] as const,
    categories: () => [...queryKeys.inventory.all, "categories"] as const,
    suppliers: () => [...queryKeys.inventory.all, "suppliers"] as const,
    movements: (itemId: string, page: number) =>
      [...queryKeys.inventory.all, "movements", itemId, page] as const,
    prices: (itemId: string) =>
      [...queryKeys.inventory.all, "prices", itemId] as const,
  },
  serviceSchedule: {
    all: ["service-schedule"] as const,
    fleet: () => [...queryKeys.serviceSchedule.all, "fleet"] as const,
    plans: () => [...queryKeys.serviceSchedule.all, "plans"] as const,
  },
  purchasing: {
    all: ["purchasing"] as const,
    orders: () => [...queryKeys.purchasing.all, "orders"] as const,
    order: (id: string) => [...queryKeys.purchasing.all, "order", id] as const,
    requests: () => [...queryKeys.purchasing.all, "requests"] as const,
    request: (id: string) => [...queryKeys.purchasing.all, "request", id] as const,
    suggestions: () => [...queryKeys.purchasing.all, "suggestions"] as const,
    invoices: () => [...queryKeys.purchasing.all, "invoices"] as const,
    payables: () => [...queryKeys.purchasing.all, "payables"] as const,
    recap: (year: number) =>
      [...queryKeys.purchasing.all, "recap", year] as const,
  },
  workOrders: {
    all: ["work-orders"] as const,
    list: () => [...queryKeys.workOrders.all, "list"] as const,
  },
  users: {
    all: ["users"] as const,
    lists: () => [...queryKeys.users.all, "list"] as const,
    heads: () => [...queryKeys.users.all, "heads"] as const,
  },
  auditLogs: {
    all: ["audit-logs"] as const,
    list: (filters: ListQueryParams) =>
      [...queryKeys.auditLogs.all, "list", filters] as const,
  },
  fleetHealth: {
    all: ["fleet-health"] as const,
    fleet: () => [...queryKeys.fleetHealth.all, "fleet"] as const,
    summary: (filters?: ListQueryParams) =>
      [...queryKeys.fleetHealth.all, "summary", filters ?? {}] as const,
    analytics: (filters?: ListQueryParams) =>
      [...queryKeys.fleetHealth.all, "analytics", filters ?? {}] as const,
  },
} as const;
