// src/services/vehicleInspectionService.ts
// Pure Axios service module matching NestJS /api/v1/vehicle-inspections (BAP)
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
  CreateVehicleInspectionDto,
  UpdateVehicleInspectionDto,
  VehicleInspectionDto,
  VehicleInspectionStatusDto,
} from "@/types/apiDtos";

const BASE = "/vehicle-inspections";

export interface VehicleInspectionListParams {
  page?: number;
  limit?: number;
  vehicleId?: string;
  status?: VehicleInspectionStatusDto;
}

async function postAction(
  id: string,
  action: "submit" | "approve",
): Promise<VehicleInspectionDto> {
  const response = await apiClient.post<
    ApiSuccessResponse<VehicleInspectionDto>
  >(`${BASE}/${id}/${action}`);
  return unwrapApiData(response);
}

export const vehicleInspectionService = {
  async list(
    params: VehicleInspectionListParams,
  ): Promise<PaginatedResult<VehicleInspectionDto>> {
    const response = await apiClient.get<
      ApiSuccessResponse<VehicleInspectionDto[], PaginationMeta>
    >(BASE, { params });
    return unwrapPaginatedResponse(response);
  },

  async create(
    payload: CreateVehicleInspectionDto,
  ): Promise<VehicleInspectionDto> {
    const response = await apiClient.post<
      ApiSuccessResponse<VehicleInspectionDto>
    >(BASE, payload);
    return unwrapApiData(response);
  },

  async update(
    id: string,
    payload: UpdateVehicleInspectionDto,
  ): Promise<VehicleInspectionDto> {
    const response = await apiClient.patch<
      ApiSuccessResponse<VehicleInspectionDto>
    >(`${BASE}/${id}`, payload);
    return unwrapApiData(response);
  },

  /** Kunci BAP; bagian BAP di audit bulanan selesai */
  submit: (id: string) => postAction(id, "submit"),

  /** Persetujuan Kepala Mekanik */
  approve: (id: string) => postAction(id, "approve"),

  async removeDraft(id: string): Promise<null> {
    await apiClient.delete(`${BASE}/${id}`);
    return null;
  },

  async removeAttachment(id: string, attachmentId: string): Promise<null> {
    await apiClient.delete(`${BASE}/${id}/attachments/${attachmentId}`);
    return null;
  },
};
