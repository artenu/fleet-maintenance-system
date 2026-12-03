// src/types/api.ts
// Shared REST API contract types aligned with Standarisasi Tech Stack Artenu v2.3 (Sections 5.6 & 8)

export interface FieldError {
  field: string;
  message: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
}

export interface ApiSuccessResponse<T, M = PaginationMeta | undefined> {
  success: true;
  message: string;
  data: T;
  meta?: M;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: FieldError[];
}

export type QueryParamValue = string | number | boolean | undefined | null;

export interface ListQueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  search?: string;
  [key: string]: QueryParamValue;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
  message: string;
}
