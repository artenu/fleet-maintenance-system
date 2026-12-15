// src/services/dashboardService.ts
// Pure Axios service module matching NestJS /api/v1/dashboard
import { apiClient, unwrapApiData } from "@/lib/api-client";
import type { ApiSuccessResponse } from "@/types/api";
import type { FleetDashboardDto } from "@/types/apiDtos";

export const dashboardService = {
  /** Per truk: denah roda, BAP terakhir, audit bulan ini + stok ban */
  async fleet(): Promise<FleetDashboardDto> {
    const response =
      await apiClient.get<ApiSuccessResponse<FleetDashboardDto>>(
        "/dashboard/fleet",
      );
    return unwrapApiData(response);
  },
};
