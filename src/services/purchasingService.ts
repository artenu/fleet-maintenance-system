// src/services/purchasingService.ts
// Pure Axios service: PO → DO (goods receipt) → tagihan → pembayaran
import {
  apiClient,
  unwrapApiData,
  unwrapPaginatedResponse,
} from "@/lib/api-client";
import type { ApiSuccessResponse, PaginationMeta } from "@/types/api";
import type {
  ApprovePurchaseOrderDto,
  CreateGoodsReceiptDto,
  CreatePurchaseOrderDto,
  CreatePurchaseRequestDto,
  CreateSupplierInvoiceDto,
  CreateSupplierPaymentDto,
  GoodsReceiptDto,
  PayablesSummaryDto,
  PurchaseOrderDto,
  PurchaseRecapDto,
  PurchaseRequestDto,
  PurchaseSuggestionDto,
  SupplierInvoiceDto,
  UpdatePurchaseOrderDto,
  UpdatePurchaseRequestDto,
} from "@/types/apiDtos";
import { fetchAllPages } from "./fetchAllPages";

type OrderAction = "submit" | "send";
type OrderReasonAction = "cancel" | "reject" | "close";
type InvoiceReasonAction = "release" | "cancel";
type RequestReasonAction = "cancel" | "reject";

async function postRequest(
  path: string,
  body: object = {},
): Promise<PurchaseRequestDto> {
  const response = await apiClient.post<
    ApiSuccessResponse<PurchaseRequestDto>
  >(path, body);
  return unwrapApiData(response);
}

async function postOrder(
  path: string,
  body: object = {},
): Promise<PurchaseOrderDto> {
  const response = await apiClient.post<ApiSuccessResponse<PurchaseOrderDto>>(
    path,
    body,
  );
  return unwrapApiData(response);
}

async function postInvoice(
  path: string,
  body: object,
): Promise<SupplierInvoiceDto> {
  const response = await apiClient.post<
    ApiSuccessResponse<SupplierInvoiceDto>
  >(path, body);
  return unwrapApiData(response);
}

export const purchasingService = {
  // ---------------------------------------------------- permintaan gudang
  listRequests(): Promise<PurchaseRequestDto[]> {
    return fetchAllPages(async (page, limit) => {
      const response = await apiClient.get<
        ApiSuccessResponse<PurchaseRequestDto[], PaginationMeta>
      >("/purchase-requests", { params: { page, limit } });
      return unwrapPaginatedResponse(response);
    });
  },

  async request(id: string): Promise<PurchaseRequestDto> {
    const response = await apiClient.get<
      ApiSuccessResponse<PurchaseRequestDto>
    >(`/purchase-requests/${id}`);
    return unwrapApiData(response);
  },

  createRequest(payload: CreatePurchaseRequestDto): Promise<PurchaseRequestDto> {
    return postRequest("/purchase-requests", payload);
  },

  async updateRequest(
    id: string,
    payload: UpdatePurchaseRequestDto,
  ): Promise<PurchaseRequestDto> {
    const response = await apiClient.patch<
      ApiSuccessResponse<PurchaseRequestDto>
    >(`/purchase-requests/${id}`, payload);
    return unwrapApiData(response);
  },

  submitRequest(id: string): Promise<PurchaseRequestDto> {
    return postRequest(`/purchase-requests/${id}/submit`);
  },

  requestReasonAction(
    id: string,
    action: RequestReasonAction,
    reason: string,
  ): Promise<PurchaseRequestDto> {
    return postRequest(`/purchase-requests/${id}/${action}`, { reason });
  },

  // ---------------------------------------------------------------- PO
  listOrders(): Promise<PurchaseOrderDto[]> {
    return fetchAllPages(async (page, limit) => {
      const response = await apiClient.get<
        ApiSuccessResponse<PurchaseOrderDto[], PaginationMeta>
      >("/purchase-orders", { params: { page, limit } });
      return unwrapPaginatedResponse(response);
    });
  },

  async order(id: string): Promise<PurchaseOrderDto> {
    const response = await apiClient.get<ApiSuccessResponse<PurchaseOrderDto>>(
      `/purchase-orders/${id}`,
    );
    return unwrapApiData(response);
  },

  createOrder(payload: CreatePurchaseOrderDto): Promise<PurchaseOrderDto> {
    return postOrder("/purchase-orders", payload);
  },

  async updateOrder(
    id: string,
    payload: UpdatePurchaseOrderDto,
  ): Promise<PurchaseOrderDto> {
    const response = await apiClient.patch<
      ApiSuccessResponse<PurchaseOrderDto>
    >(`/purchase-orders/${id}`, payload);
    return unwrapApiData(response);
  },

  orderAction(id: string, action: OrderAction): Promise<PurchaseOrderDto> {
    return postOrder(`/purchase-orders/${id}/${action}`);
  },

  orderReasonAction(
    id: string,
    action: OrderReasonAction,
    reason: string,
  ): Promise<PurchaseOrderDto> {
    return postOrder(`/purchase-orders/${id}/${action}`, { reason });
  },

  approveOrder(
    id: string,
    payload: ApprovePurchaseOrderDto,
  ): Promise<PurchaseOrderDto> {
    return postOrder(`/purchase-orders/${id}/approve`, payload);
  },

  async receiveGoods(payload: CreateGoodsReceiptDto): Promise<GoodsReceiptDto> {
    const response = await apiClient.post<ApiSuccessResponse<GoodsReceiptDto>>(
      "/goods-receipts",
      payload,
    );
    return unwrapApiData(response);
  },

  async suggestions(): Promise<PurchaseSuggestionDto[]> {
    const response = await apiClient.get<
      ApiSuccessResponse<PurchaseSuggestionDto[]>
    >("/purchasing/suggestions");
    return unwrapApiData(response);
  },

  async recap(year: number): Promise<PurchaseRecapDto> {
    const response = await apiClient.get<ApiSuccessResponse<PurchaseRecapDto>>(
      "/purchasing/recap",
      { params: { year } },
    );
    return unwrapApiData(response);
  },

  // ---------------------------------------------------------------- tagihan
  listInvoices(): Promise<SupplierInvoiceDto[]> {
    return fetchAllPages(async (page, limit) => {
      const response = await apiClient.get<
        ApiSuccessResponse<SupplierInvoiceDto[], PaginationMeta>
      >("/supplier-invoices", { params: { page, limit } });
      return unwrapPaginatedResponse(response);
    });
  },

  async payablesSummary(): Promise<PayablesSummaryDto> {
    const response = await apiClient.get<
      ApiSuccessResponse<PayablesSummaryDto>
    >("/supplier-invoices/summary");
    return unwrapApiData(response);
  },

  createInvoice(payload: CreateSupplierInvoiceDto): Promise<SupplierInvoiceDto> {
    return postInvoice("/supplier-invoices", payload);
  },

  invoiceReasonAction(
    id: string,
    action: InvoiceReasonAction,
    reason: string,
  ): Promise<SupplierInvoiceDto> {
    return postInvoice(`/supplier-invoices/${id}/${action}`, { reason });
  },

  pay(id: string, payload: CreateSupplierPaymentDto): Promise<SupplierInvoiceDto> {
    return postInvoice(`/supplier-invoices/${id}/payments`, payload);
  },

  voidPayment(paymentId: string, reason: string): Promise<SupplierInvoiceDto> {
    return postInvoice(`/supplier-payments/${paymentId}/void`, { reason });
  },
};
