// src/services/tireService.ts
// Pure Axios service module (no React hooks) matching NestJS /api/v1/tires contract
import {
  apiClient,
  unwrapApiData,
  unwrapPaginatedResponse,
} from "@/lib/api-client";
import {
  type ApiSuccessResponse,
  type ListQueryParams,
  type PaginatedResult,
  type PaginationMeta,
} from "@/types/api";
import { type TireAsset, type WheelPosition } from "@/types/TireManagement/tires";

export interface TireListParams extends ListQueryParams {
  retreadStatus?: TireAsset["retreadStatus"];
  currentPosition?: WheelPosition;
  currentVehicleId?: string;
}

export interface MountTirePayload {
  vehicleId: string;
  position: WheelPosition;
  installOdometer: number;
  installDate: string; // YYYY-MM-DD (Artenu v2.3 Section 9.2)
  notes?: string;
}

export interface AfkirTirePayload {
  finalDisposition: "SCRAPPED" | "SOLD";
  disposalReason: string;
  disposedAt: string; // YYYY-MM-DD
  salePrice?: string; // Numeric string for Decimal(18, 2) (Artenu v2.3 Section 9.1)
  buyerName?: string;
}

export const tireService = {
  async list(params?: TireListParams): Promise<PaginatedResult<TireAsset>> {
    const response = await apiClient.get<
      ApiSuccessResponse<TireAsset[], PaginationMeta>
    >("/tires", { params });
    return unwrapPaginatedResponse(response);
  },

  async getById(tireId: string): Promise<TireAsset> {
    const response = await apiClient.get<ApiSuccessResponse<TireAsset>>(
      `/tires/${tireId}`,
    );
    return unwrapApiData(response);
  },

  async mount(tireId: string, payload: MountTirePayload): Promise<TireAsset> {
    const response = await apiClient.post<ApiSuccessResponse<TireAsset>>(
      `/tires/${tireId}/mount`,
      payload,
    );
    return unwrapApiData(response);
  },

  async afkir(tireId: string, payload: AfkirTirePayload): Promise<TireAsset> {
    const response = await apiClient.post<ApiSuccessResponse<TireAsset>>(
      `/tires/${tireId}/afkir`,
      payload,
    );
    return unwrapApiData(response);
  },
};
