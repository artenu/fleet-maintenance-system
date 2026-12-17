// src/services/chassisService.ts
// Daftar sasis + rangkai / lepas sasis (NestJS /api/v1/chassis & /vehicles/:id/hook|drop)
import { apiClient, unwrapPaginatedResponse } from "@/lib/api-client";
import type { ApiSuccessResponse, PaginationMeta } from "@/types/api";
import type {
  ChassisAxleConfigDto,
  ChassisDto,
  HookChassisDto,
} from "@/types/apiDtos";
import { fetchAllPages } from "./fetchAllPages";

export const chassisService = {
  listAll(): Promise<ChassisDto[]> {
    return fetchAllPages(async (page, limit) => {
      const response = await apiClient.get<
        ApiSuccessResponse<ChassisDto[], PaginationMeta>
      >("/chassis", { params: { page, limit } });
      return unwrapPaginatedResponse(response);
    });
  },

  async updateAxle(
    chassisId: string,
    axleConfig: ChassisAxleConfigDto,
  ): Promise<null> {
    await apiClient.patch(`/chassis/${chassisId}`, { axleConfig });
    return null;
  },

  async hook(vehicleId: string, payload: HookChassisDto): Promise<null> {
    await apiClient.post(`/vehicles/${vehicleId}/hook`, payload);
    return null;
  },

  async drop(vehicleId: string): Promise<null> {
    await apiClient.post(`/vehicles/${vehicleId}/drop`, {});
    return null;
  },
};
