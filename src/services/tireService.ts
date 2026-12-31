// src/services/tireService.ts
// Pure Axios service module (no React hooks) matching NestJS /api/v1/tires & /tire-events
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
  CreateTireInspectionDto,
  DisposeTireDto,
  MechanicOverrideDto,
  MountTireDto,
  MoveTireDto,
  ReplaceTireDto,
  RequestTireSaleDto,
  TireActionResultDto,
  CreateTireBrandDto,
  TireBrandDto,
  UpdateTireBrandDto,
  TireDto,
  TireEventDto,
  TireInspectionDto,
  TireStatusCountsDto,
  UnmountTireDto,
  UpdateTireDto,
} from "@/types/apiDtos";
import type { TireLifecycleLocationStatus } from "@/types/TireLifecycleView";
import { fetchAllPages } from "./fetchAllPages";

export interface TireListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: TireLifecycleLocationStatus;
  brandId?: string;
  vehicleId?: string;
  chassisId?: string;
  sort?: "serial" | "recent";
}

export interface TireEventListParams {
  page?: number;
  limit?: number;
  tireId?: string;
  vehicleId?: string;
  eventTypes?: string; // "INSTALLED,ROTATED"
  search?: string;
  from?: string;
  to?: string;
}

/** Satu aksi ban: POST /tires/:id/<aksi> */
async function postTireAction<TPayload>(
  tireId: string,
  action: string,
  payload: TPayload,
): Promise<TireActionResultDto> {
  const response = await apiClient.post<
    ApiSuccessResponse<TireActionResultDto>
  >(`/tires/${tireId}/${action}`, payload);
  return unwrapApiData(response);
}

export const tireService = {
  async list(params?: TireListParams): Promise<PaginatedResult<TireDto>> {
    const response = await apiClient.get<
      ApiSuccessResponse<TireDto[], PaginationMeta>
    >("/tires", { params });
    return unwrapPaginatedResponse(response);
  },

  /** Semua ban (gudang, terpasang, vulkanisir, afkir, sudah dilepas) */
  listAll(): Promise<TireDto[]> {
    return fetchAllPages((page, limit) => tireService.list({ page, limit }));
  },

  /** Semua ban dengan satu status (mis. RETREAD untuk PO vulkanisir, PENDING_DISPOSAL untuk dijual) */
  listByStatus(status: TireLifecycleLocationStatus): Promise<TireDto[]> {
    return fetchAllPages((page, limit) =>
      tireService.list({ page, limit, status, sort: "recent" }),
    );
  },

  /** Pasang ban gudang ke slot kosong */
  mount: (tireId: string, payload: MountTireDto) =>
    postTireAction(tireId, "mount", payload),

  /** Lepas ban ke gudang / vulkanisir / Area Afkir */
  unmount: (tireId: string, payload: UnmountTireDto) =>
    postTireAction(tireId, "unmount", payload),

  /** Pindah posisi (bertukar jika slot tujuan terisi) */
  move: (tireId: string, payload: MoveTireDto) =>
    postTireAction(tireId, "move", payload),

  /** Ganti ban terpasang dengan ban gudang */
  replace: (tireId: string, payload: ReplaceTireDto) =>
    postTireAction(tireId, "replace", payload),

  override: (tireId: string, payload: MechanicOverrideDto) =>
    postTireAction(tireId, "override", payload),

  /** Data terbaru satu ban (untuk form edit) */
  async get(tireId: string): Promise<TireDto> {
    const response = await apiClient.get<ApiSuccessResponse<TireDto>>(
      `/tires/${tireId}`,
    );
    return unwrapApiData(response);
  },

  /** Koreksi data ban; status vulkanisir & tgl masuk gudang wajib alasan */
  async update(tireId: string, payload: UpdateTireDto): Promise<TireDto> {
    const response = await apiClient.patch<ApiSuccessResponse<TireDto>>(
      `/tires/${tireId}`,
      payload,
    );
    return unwrapApiData(response);
  },

  async inspect(
    tireId: string,
    payload: CreateTireInspectionDto,
  ): Promise<null> {
    await apiClient.post(`/tires/${tireId}/inspections`, payload);
    return null;
  },

  /** Inspeksi terakhir satu ban (null = belum pernah) */
  async latestInspection(tireId: string): Promise<TireInspectionDto | null> {
    const response = await apiClient.get<
      ApiSuccessResponse<TireInspectionDto[], PaginationMeta>
    >(`/tires/${tireId}/inspections`, { params: { page: 1, limit: 1 } });
    return unwrapApiData(response)[0] ?? null;
  },

  async brands(): Promise<TireBrandDto[]> {
    const response =
      await apiClient.get<ApiSuccessResponse<TireBrandDto[]>>("/tire-brands");
    return unwrapApiData(response);
  },

  /** Admin: tambah merk ban (tier & pengali toleransi KM) */
  async createBrand(payload: CreateTireBrandDto): Promise<TireBrandDto> {
    const response = await apiClient.post<ApiSuccessResponse<TireBrandDto>>(
      "/tire-brands",
      payload,
    );
    return unwrapApiData(response);
  },

  async updateBrand(
    id: string,
    payload: UpdateTireBrandDto,
  ): Promise<TireBrandDto> {
    const response = await apiClient.patch<ApiSuccessResponse<TireBrandDto>>(
      `/tire-brands/${id}`,
      payload,
    );
    return unwrapApiData(response);
  },

  /** Penjualan ban AFKIR oleh Finance (bukti wajib) */
  async recordSale(
    tireId: string,
    payload: DisposeTireDto,
  ): Promise<TireActionResultDto> {
    const response = await apiClient.post<
      ApiSuccessResponse<TireActionResultDto>
    >(`/tires/${tireId}/dispose`, payload);
    return unwrapApiData(response);
  },

  /** Ajukan ban AFKIR di gudang untuk dijual (tanpa harga) */
  async requestSale(
    tireId: string,
    payload: RequestTireSaleDto,
  ): Promise<TireActionResultDto> {
    const response = await apiClient.post<
      ApiSuccessResponse<TireActionResultDto>
    >(`/tires/${tireId}/sale-request`, payload);
    return unwrapApiData(response);
  },

  async statusCounts(
    params?: Pick<TireListParams, "search" | "brandId">,
  ): Promise<TireStatusCountsDto> {
    const response = await apiClient.get<
      ApiSuccessResponse<TireStatusCountsDto>
    >("/tires/status-counts", { params });
    return unwrapApiData(response);
  },

  async dispose(tireId: string, payload: DisposeTireDto): Promise<TireDto> {
    const response = await apiClient.post<ApiSuccessResponse<TireDto>>(
      `/tires/${tireId}/dispose`,
      payload,
    );
    return unwrapApiData(response);
  },

  async events(
    params?: TireEventListParams,
  ): Promise<PaginatedResult<TireEventDto>> {
    const response = await apiClient.get<
      ApiSuccessResponse<TireEventDto[], PaginationMeta>
    >("/tire-events", { params });
    return unwrapPaginatedResponse(response);
  },

  /** Semua event ban (append-only) untuk menyusun riwayat di klien */
  listAllEvents(): Promise<TireEventDto[]> {
    return fetchAllPages((page, limit) => tireService.events({ page, limit }));
  },
};
