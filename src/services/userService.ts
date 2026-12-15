// src/services/userService.ts
// Pure Axios service: /users (Admin Sistem)
import {
  apiClient,
  unwrapApiData,
  unwrapPaginatedResponse,
} from "@/lib/api-client";
import type { ApiSuccessResponse, PaginationMeta } from "@/types/api";
import type {
  CreateUserDto,
  DivisionHeadDto,
  UpdateUserDto,
  UserDto,
} from "@/types/apiDtos";
import { fetchAllPages } from "./fetchAllPages";

export const userService = {
  list(): Promise<UserDto[]> {
    return fetchAllPages(async (page, limit) => {
      const response = await apiClient.get<
        ApiSuccessResponse<UserDto[], PaginationMeta>
      >("/users", { params: { page, limit } });
      return unwrapPaginatedResponse(response);
    });
  },

  async divisionHeads(): Promise<DivisionHeadDto[]> {
    const response = await apiClient.get<ApiSuccessResponse<DivisionHeadDto[]>>(
      "/users/division-heads",
    );
    return unwrapApiData(response);
  },

  async create(payload: CreateUserDto): Promise<UserDto> {
    const response = await apiClient.post<ApiSuccessResponse<UserDto>>(
      "/users",
      payload,
    );
    return unwrapApiData(response);
  },

  async update(id: string, payload: UpdateUserDto): Promise<UserDto> {
    const response = await apiClient.patch<ApiSuccessResponse<UserDto>>(
      `/users/${id}`,
      payload,
    );
    return unwrapApiData(response);
  },

  async setActive(id: string, isActive: boolean): Promise<UserDto> {
    const response = await apiClient.post<ApiSuccessResponse<UserDto>>(
      `/users/${id}/${isActive ? "activate" : "deactivate"}`,
    );
    return unwrapApiData(response);
  },

  async resetPassword(id: string, password: string): Promise<null> {
    const response = await apiClient.post<ApiSuccessResponse<null>>(
      `/users/${id}/reset-password`,
      { password },
    );
    return unwrapApiData(response);
  },
};
