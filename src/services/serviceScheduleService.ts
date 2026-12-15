// src/services/serviceScheduleService.ts
// Pure Axios service: servis berkala (/service-status, /service-plans, /service-work, /service-records)
import { apiClient, unwrapApiData } from "@/lib/api-client";
import type { ApiSuccessResponse } from "@/types/api";
import type {
  CreateServiceRecordDto,
  FleetServiceStatusDto,
  RecordServiceWorkDto,
  ServicePlanDto,
  ServiceWorkResultDto,
} from "@/types/apiDtos";

export const serviceScheduleService = {
  /** Semua truk aktif + sasis yang digandeng, paling mendesak dulu */
  async fleet(): Promise<FleetServiceStatusDto[]> {
    const response =
      await apiClient.get<ApiSuccessResponse<FleetServiceStatusDto[]>>(
        "/service-status",
      );
    return unwrapApiData(response);
  },

  async plans(): Promise<ServicePlanDto[]> {
    const response =
      await apiClient.get<ApiSuccessResponse<ServicePlanDto[]>>(
        "/service-plans",
      );
    return unwrapApiData(response);
  },

  /** Catat servis: beberapa pekerjaan sekaligus, barang keluar dari gudang */
  async recordWork(
    payload: RecordServiceWorkDto,
  ): Promise<ServiceWorkResultDto> {
    const response = await apiClient.post<
      ApiSuccessResponse<ServiceWorkResultDto>
    >("/service-work", payload);
    return unwrapApiData(response);
  },

  /** Isi servis terakhir (sebelum aplikasi dipakai), tanpa mengurangi stok */
  async recordHistory(payload: CreateServiceRecordDto): Promise<void> {
    await apiClient.post("/service-records", payload);
  },
};
