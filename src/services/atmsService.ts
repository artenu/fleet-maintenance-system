// src/services/atmsService.ts
// Koneksi ATMS: status sinkron & sinkron manual (NestJS /api/v1/integrations/atms)
import { apiClient, unwrapApiData } from "@/lib/api-client";
import type { ApiSuccessResponse } from "@/types/api";
import type { AtmsStatusDto, AtmsSyncRunDto } from "@/types/apiDtos";

/** Sinkron mengambil beberapa halaman data dari ATMS, jadi boleh lebih lama dari biasa */
const SYNC_TIMEOUT_MS = 120_000;

export const atmsService = {
  async status(): Promise<AtmsStatusDto> {
    const response = await apiClient.get<ApiSuccessResponse<AtmsStatusDto>>(
      "/integrations/atms/status",
    );
    return unwrapApiData(response);
  },

  async sync(): Promise<AtmsSyncRunDto> {
    const response = await apiClient.post<ApiSuccessResponse<AtmsSyncRunDto>>(
      "/integrations/atms/sync",
      {},
      { timeout: SYNC_TIMEOUT_MS },
    );
    return unwrapApiData(response);
  },
};
