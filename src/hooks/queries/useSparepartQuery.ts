// src/hooks/queries/useSparepartQuery.ts
// Read hooks: stok sparepart, servis berkala, pembelian
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { LIVE_REFETCH_MS } from "@/lib/query-client";
import { queryKeys } from "@/lib/query-keys";
import {
  inventoryService,
  purchasingService,
  serviceScheduleService,
} from "@/services";
import type { PaginatedResult } from "@/types/api";
import type {
  FleetServiceStatusDto,
  InventoryCategoryDto,
  InventoryItemDto,
  ItemPriceDto,
  PayablesSummaryDto,
  PurchaseOrderDto,
  PurchaseRequestDto,
  PurchaseRecapDto,
  PurchaseSuggestionDto,
  ServicePlanDto,
  StockMovementDto,
  SupplierDto,
  SupplierInvoiceDto,
} from "@/types/apiDtos";

interface ApiQueryOptions {
  enabled?: boolean;
}

export const STOCK_CARD_PAGE_SIZE = 10;

export function useInventoryItemsQuery({
  enabled = true,
}: ApiQueryOptions = {}) {
  return useQuery<InventoryItemDto[], ApiError>({
    queryKey: queryKeys.inventory.items(),
    queryFn: inventoryService.listItems,
    enabled,
    refetchInterval: LIVE_REFETCH_MS,
  });
}

export function useInventoryCategoriesQuery() {
  return useQuery<InventoryCategoryDto[], ApiError>({
    queryKey: queryKeys.inventory.categories(),
    queryFn: inventoryService.categories,
    staleTime: Infinity,
  });
}

export function useSuppliersQuery() {
  return useQuery<SupplierDto[], ApiError>({
    queryKey: queryKeys.inventory.suppliers(),
    queryFn: inventoryService.suppliers,
  });
}

/** Kartu stok satu barang, terbaru dulu */
export function useStockCardQuery(itemId: string | null, page: number) {
  return useQuery<PaginatedResult<StockMovementDto>, ApiError>({
    queryKey: queryKeys.inventory.movements(itemId ?? "", page),
    queryFn: () =>
      inventoryService.movements({
        itemId: itemId ?? undefined,
        page,
        limit: STOCK_CARD_PAGE_SIZE,
      }),
    enabled: Boolean(itemId),
    placeholderData: keepPreviousData,
  });
}

/** Riwayat harga (Finance) */
export function useItemPricesQuery(itemId: string | null, enabled: boolean) {
  return useQuery<ItemPriceDto[], ApiError>({
    queryKey: queryKeys.inventory.prices(itemId ?? ""),
    queryFn: () => inventoryService.prices(itemId ?? ""),
    enabled: enabled && Boolean(itemId),
  });
}

export function useFleetServiceQuery() {
  return useQuery<FleetServiceStatusDto[], ApiError>({
    queryKey: queryKeys.serviceSchedule.fleet(),
    queryFn: serviceScheduleService.fleet,
  });
}

export function useServicePlansQuery() {
  return useQuery<ServicePlanDto[], ApiError>({
    queryKey: queryKeys.serviceSchedule.plans(),
    queryFn: serviceScheduleService.plans,
  });
}

export function usePurchaseOrdersQuery({
  enabled = true,
}: ApiQueryOptions = {}) {
  return useQuery<PurchaseOrderDto[], ApiError>({
    queryKey: queryKeys.purchasing.orders(),
    queryFn: purchasingService.listOrders,
    refetchInterval: LIVE_REFETCH_MS,
    enabled,
  });
}

export function usePurchaseRequestsQuery({
  enabled = true,
}: ApiQueryOptions = {}) {
  return useQuery<PurchaseRequestDto[], ApiError>({
    queryKey: queryKeys.purchasing.requests(),
    queryFn: purchasingService.listRequests,
    refetchInterval: LIVE_REFETCH_MS,
    enabled,
  });
}

/** Detail permintaan pembelian gudang */
export function usePurchaseRequestQuery(id: string | null) {
  return useQuery<PurchaseRequestDto, ApiError>({
    queryKey: queryKeys.purchasing.request(id ?? ""),
    queryFn: () => purchasingService.request(id ?? ""),
    enabled: Boolean(id),
  });
}

/** Detail PO: harga daftar harga (Finance) & penerimaan barang */
export function usePurchaseOrderQuery(id: string | null) {
  return useQuery<PurchaseOrderDto, ApiError>({
    queryKey: queryKeys.purchasing.order(id ?? ""),
    queryFn: () => purchasingService.order(id ?? ""),
    enabled: Boolean(id),
  });
}

export function usePurchaseSuggestionsQuery({
  enabled = true,
}: ApiQueryOptions = {}) {
  return useQuery<PurchaseSuggestionDto[], ApiError>({
    queryKey: queryKeys.purchasing.suggestions(),
    queryFn: purchasingService.suggestions,
    enabled,
  });
}

export function useSupplierInvoicesQuery() {
  return useQuery<SupplierInvoiceDto[], ApiError>({
    queryKey: queryKeys.purchasing.invoices(),
    queryFn: purchasingService.listInvoices,
  });
}

export function usePayablesSummaryQuery() {
  return useQuery<PayablesSummaryDto, ApiError>({
    queryKey: queryKeys.purchasing.payables(),
    queryFn: purchasingService.payablesSummary,
  });
}

export function usePurchaseRecapQuery(year: number) {
  return useQuery<PurchaseRecapDto, ApiError>({
    queryKey: queryKeys.purchasing.recap(year),
    queryFn: () => purchasingService.recap(year),
    placeholderData: keepPreviousData,
  });
}
