// src/services/workOrderService.ts
// Pure Axios service module matching NestJS /api/v1/work-orders (SPK bengkel)
import {
  apiClient,
  unwrapApiData,
  unwrapPaginatedResponse,
} from "@/lib/api-client";
import type { ApiSuccessResponse, PaginationMeta } from "@/types/api";
import type {
  CompleteWorkOrderDto,
  CreateWorkOrderDto,
  UpdateWorkOrderDto,
  WorkOrderDto,
} from "@/types/apiDtos";
import { fetchAllPages } from "./fetchAllPages";

const BASE = "/work-orders";

async function post<TPayload>(
  path: string,
  payload: TPayload,
): Promise<WorkOrderDto> {
  const response = await apiClient.post<ApiSuccessResponse<WorkOrderDto>>(
    `${BASE}${path}`,
    payload,
  );
  return unwrapApiData(response);
}

export const workOrderService = {
  listAll(): Promise<WorkOrderDto[]> {
    return fetchAllPages(async (page, limit) => {
      const response = await apiClient.get<
        ApiSuccessResponse<WorkOrderDto[], PaginationMeta>
      >(BASE, { params: { page, limit } });
      return unwrapPaginatedResponse(response);
    });
  },

  create: (payload: CreateWorkOrderDto) => post("", payload),

  async update(id: string, payload: UpdateWorkOrderDto): Promise<WorkOrderDto> {
    const response = await apiClient.patch<ApiSuccessResponse<WorkOrderDto>>(
      `${BASE}/${id}`,
      payload,
    );
    return unwrapApiData(response);
  },

  /** Selesai: stok sparepart dipotong dan unit siap dipakai */
  complete: (id: string, payload: CompleteWorkOrderDto) =>
    post(`/${id}/complete`, payload),

  cancel: (id: string, reason: string) => post(`/${id}/cancel`, { reason }),

  /** Finance: ongkos jasa, "150000.00" */
  setLaborCost: (id: string, laborCost: string) =>
    post(`/${id}/labor-cost`, { laborCost }),
};
