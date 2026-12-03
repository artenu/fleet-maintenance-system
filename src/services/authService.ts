// src/services/authService.ts
// Pure Axios authentication API calls matching NestJS /api/v1/auth endpoints (no React hooks)
import { apiClient, unwrapApiData } from "@/lib/api-client";
import { type ApiSuccessResponse } from "@/types/api";
import {
  type ApiUser,
  type AuthTokenResponse,
  type LoginPayload,
} from "@/types/auth/auth";

export const authService = {
  async login(payload: LoginPayload): Promise<AuthTokenResponse> {
    const response = await apiClient.post<
      ApiSuccessResponse<AuthTokenResponse>
    >("/auth/login", payload);
    return unwrapApiData(response);
  },

  async refresh(): Promise<AuthTokenResponse> {
    const response = await apiClient.post<
      ApiSuccessResponse<AuthTokenResponse>
    >("/auth/refresh");
    return unwrapApiData(response);
  },

  async logout(): Promise<null> {
    const response =
      await apiClient.post<ApiSuccessResponse<null>>("/auth/logout");
    return unwrapApiData(response);
  },

  async getMe(): Promise<ApiUser> {
    const response =
      await apiClient.get<ApiSuccessResponse<ApiUser>>("/auth/me");
    return unwrapApiData(response);
  },
};
