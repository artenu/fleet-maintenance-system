// src/services/inventoryService.ts
// Pure Axios service: /inventory-items, /inventory-movements, /suppliers
import {
  apiClient,
  unwrapApiData,
  unwrapPaginatedResponse,
} from "@/lib/api-client";
import type {
  ApiSuccessResponse,
  PaginatedResult,
  PaginationMeta,
} from "@/types/api";
import type {
  AdjustStockDto,
  CreateInventoryItemDto,
  CreateItemPriceDto,
  CreateSupplierDto,
  InventoryCategoryDto,
  InventoryItemDto,
  IssueStockDto,
  ItemPriceDto,
  StockMovementDto,
  SupplierDto,
  UpdateInventoryItemDto,
  UpdateSupplierDto,
} from "@/types/apiDtos";
import { fetchAllPages } from "./fetchAllPages";

export interface MovementQuery {
  itemId?: string;
  vehicleId?: string;
  page: number;
  limit: number;
}

export const inventoryService = {
  /** Semua barang aktif (katalog kecil: belasan s.d. ratusan baris) */
  listItems(): Promise<InventoryItemDto[]> {
    return fetchAllPages(async (page, limit) => {
      const response = await apiClient.get<
        ApiSuccessResponse<InventoryItemDto[], PaginationMeta>
      >("/inventory-items", { params: { page, limit } });
      return unwrapPaginatedResponse(response);
    });
  },

  async categories(): Promise<InventoryCategoryDto[]> {
    const response = await apiClient.get<
      ApiSuccessResponse<InventoryCategoryDto[]>
    >("/inventory-categories");
    return unwrapApiData(response);
  },

  async createItem(payload: CreateInventoryItemDto): Promise<InventoryItemDto> {
    const response = await apiClient.post<ApiSuccessResponse<InventoryItemDto>>(
      "/inventory-items",
      payload,
    );
    return unwrapApiData(response);
  },

  async updateItem(
    itemId: string,
    payload: UpdateInventoryItemDto,
  ): Promise<InventoryItemDto> {
    const response = await apiClient.patch<
      ApiSuccessResponse<InventoryItemDto>
    >(`/inventory-items/${itemId}`, payload);
    return unwrapApiData(response);
  },

  async movements(
    query: MovementQuery,
  ): Promise<PaginatedResult<StockMovementDto>> {
    const response = await apiClient.get<
      ApiSuccessResponse<StockMovementDto[], PaginationMeta>
    >("/inventory-movements", { params: query });
    return unwrapPaginatedResponse(response);
  },

  async prices(itemId: string): Promise<ItemPriceDto[]> {
    const response = await apiClient.get<ApiSuccessResponse<ItemPriceDto[]>>(
      `/inventory-items/${itemId}/prices`,
    );
    return unwrapApiData(response);
  },

  async createPrice(
    itemId: string,
    payload: CreateItemPriceDto,
  ): Promise<ItemPriceDto> {
    const response = await apiClient.post<ApiSuccessResponse<ItemPriceDto>>(
      `/inventory-items/${itemId}/prices`,
      payload,
    );
    return unwrapApiData(response);
  },

  async issue(
    itemId: string,
    payload: IssueStockDto,
  ): Promise<StockMovementDto> {
    const response = await apiClient.post<
      ApiSuccessResponse<StockMovementDto>
    >(`/inventory-items/${itemId}/issue`, payload);
    return unwrapApiData(response);
  },

  async adjust(
    itemId: string,
    payload: AdjustStockDto,
  ): Promise<StockMovementDto> {
    const response = await apiClient.post<
      ApiSuccessResponse<StockMovementDto>
    >(`/inventory-items/${itemId}/adjust`, payload);
    return unwrapApiData(response);
  },

  async suppliers(): Promise<SupplierDto[]> {
    const response =
      await apiClient.get<ApiSuccessResponse<SupplierDto[]>>("/suppliers");
    return unwrapApiData(response);
  },

  async createSupplier(payload: CreateSupplierDto): Promise<SupplierDto> {
    const response = await apiClient.post<ApiSuccessResponse<SupplierDto>>(
      "/suppliers",
      payload,
    );
    return unwrapApiData(response);
  },

  async updateSupplier(
    id: string,
    payload: UpdateSupplierDto,
  ): Promise<SupplierDto> {
    const response = await apiClient.patch<ApiSuccessResponse<SupplierDto>>(
      `/suppliers/${id}`,
      payload,
    );
    return unwrapApiData(response);
  },
};
