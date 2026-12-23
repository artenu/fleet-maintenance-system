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
  BapActivityDto,
  CreateVehicleInspectionDto,
  ReviseVehicleInspectionDto,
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

  /** reason wajib jika BAP sudah disubmit */
  async removeAttachment(
    id: string,
    attachmentId: string,
    reason?: string,
  ): Promise<null> {
    await apiClient.delete(`${BASE}/${id}/attachments/${attachmentId}`, {
      data: reason ? { reason } : undefined,
    });
    return null;
  },

  /** Edit BAP yang sudah SUBMITTED/APPROVED (APPROVED kembali ke SUBMITTED) */
  async revise(
    id: string,
    payload: ReviseVehicleInspectionDto,
  ): Promise<VehicleInspectionDto> {
    const response = await apiClient.post<
      ApiSuccessResponse<VehicleInspectionDto>
    >(`${BASE}/${id}/revise`, payload);
    return unwrapApiData(response);
  },

  /** Hapus seluruh BAP, status apa pun */
  async voidBap(id: string, reason: string): Promise<null> {
    await apiClient.post(`${BASE}/${id}/void`, { reason });
    return null;
  },

  /** Riwayat aktivitas, lama ➔ baru */
  async activity(id: string): Promise<BapActivityDto[]> {
    const response = await apiClient.get<ApiSuccessResponse<BapActivityDto[]>>(
      `${BASE}/${id}/activity`,
    );
    return unwrapApiData(response);
  },
};
