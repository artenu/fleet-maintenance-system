// src/hooks/mutations/useSparepartMutation.ts
// Write hooks: stok sparepart, servis berkala, pembelian. Semua invalidasi stok, PO & servis.
import {
  useMutation,
  useQueryClient,
  type UseMutationResult,
} from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import {
  attachmentService,
  inventoryService,
  purchasingService,
  serviceScheduleService,
} from "@/services";
import { tireService } from "@/services/tireService";
import type {
  AdjustStockDto,
  ApprovePurchaseOrderDto,
  CreateGoodsReceiptDto,
  CreateInventoryItemDto,
  DisposeTireDto,
  InventoryItemDto,
  TireActionResultDto,
  CreateItemPriceDto,
  CreatePurchaseOrderDto,
  CreatePurchaseRequestDto,
  CreateServiceRecordDto,
  CreateSupplierDto,
  CreateSupplierInvoiceDto,
  CreateSupplierPaymentDto,
  GoodsReceiptDto,
  IssueStockDto,
  ItemPriceDto,
  PurchaseOrderDto,
  RecordServiceWorkDto,
  ServiceWorkResultDto,
  StockMovementDto,
  SupplierDto,
  SupplierInvoiceDto,
  UpdateSupplierDto,
  PurchaseRequestDto,
} from "@/types/apiDtos";

/** Satu aksi mengubah stok, PO, tagihan, servis & dashboard sekaligus */
export function useSparepartMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
): UseMutationResult<TData, ApiError, TVariables> {
  const queryClient = useQueryClient();
  return useMutation<TData, ApiError, TVariables>({
    mutationFn,
    onSuccess: async () => {
      await Promise.all(
        [
          queryKeys.inventory.all,
          queryKeys.purchasing.all,
          queryKeys.serviceSchedule.all,
          queryKeys.fleetHealth.all,
          queryKeys.workOrders.all,
          // tire PO receipts register tires; retread receipts move them
          queryKeys.tires.all,
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      );
    },
  });
}

/** Payload aksi BE + file lampiran yang diunggah dulu (attachmentIds) */
type WithFiles<T> = Omit<T, "attachmentIds"> & { files: File[] };

// ---------------------------------------------------------------- stok

export function useIssueStockMutation() {
  return useSparepartMutation<
    StockMovementDto,
    { itemId: string; payload: IssueStockDto }
  >(({ itemId, payload }) => inventoryService.issue(itemId, payload));
}

export function useAdjustStockMutation() {
  return useSparepartMutation<
    StockMovementDto,
    { itemId: string; payload: AdjustStockDto }
  >(({ itemId, payload }) => inventoryService.adjust(itemId, payload));
}

export function useUpdateMinimumStockMutation() {
  return useSparepartMutation<unknown, { itemId: string; minimumStock: number }>(
    ({ itemId, minimumStock }) =>
      inventoryService.updateItem(itemId, { minimumStock }),
  );
}

export function useCreateItemPriceMutation() {
  return useSparepartMutation<
    ItemPriceDto,
    { itemId: string; payload: CreateItemPriceDto }
  >(({ itemId, payload }) => inventoryService.createPrice(itemId, payload));
}

// ---------------------------------------------------------------- supplier

export function useCreateSupplierMutation() {
  return useSparepartMutation<SupplierDto, CreateSupplierDto>((payload) =>
    inventoryService.createSupplier(payload),
  );
}

export function useUpdateSupplierMutation() {
  return useSparepartMutation<
    SupplierDto,
    { id: string; payload: UpdateSupplierDto }
  >(({ id, payload }) => inventoryService.updateSupplier(id, payload));
}

// ---------------------------------------------------------------- servis

export function useRecordServiceWorkMutation() {
  return useSparepartMutation<ServiceWorkResultDto, RecordServiceWorkDto>(
    serviceScheduleService.recordWork,
  );
}

export function useRecordServiceHistoryMutation() {
  /** Disimpan berurutan; hasil = jumlah catatan yang tersimpan */
  return useSparepartMutation<number, CreateServiceRecordDto[]>(
    async (records) => {
      for (const record of records) {
        await serviceScheduleService.recordHistory(record);
      }
      return records.length;
    },
  );
}

// ---------------------------------------------------------------- PO

export function useSaveDraftOrderMutation() {
  return useSparepartMutation<
    PurchaseOrderDto,
    { id: string | null; payload: CreatePurchaseOrderDto; submit: boolean }
  >(async ({ id, payload, submit }) => {
    const saved = id
      ? await purchasingService.updateOrder(id, payload)
      : await purchasingService.createOrder(payload);
    return submit
      ? purchasingService.orderAction(saved.id, "submit")
      : saved;
  });
}

/** Gudang: simpan permintaan (baru / ubah draft-ditolak), opsional langsung kirim ke Purchasing */
export function useSaveRequestMutation() {
  return useSparepartMutation<
    PurchaseRequestDto,
    { id: string | null; payload: CreatePurchaseRequestDto; submit: boolean }
  >(async ({ id, payload, submit }) => {
    const saved = id
      ? await purchasingService.updateRequest(id, payload)
      : await purchasingService.createRequest(payload);
    return submit ? purchasingService.submitRequest(saved.id) : saved;
  });
}

export function useSubmitRequestMutation() {
  return useSparepartMutation<PurchaseRequestDto, string>((id) =>
    purchasingService.submitRequest(id),
  );
}

/** Gudang membatalkan, Purchasing menolak: alasan wajib, tercatat di log */
export function useRequestReasonMutation() {
  return useSparepartMutation<
    PurchaseRequestDto,
    { id: string; action: "cancel" | "reject"; reason: string }
  >(({ id, action, reason }) =>
    purchasingService.requestReasonAction(id, action, reason),
  );
}

export function useOrderActionMutation() {
  return useSparepartMutation<
    PurchaseOrderDto,
    { id: string; action: "submit" | "send" }
  >(({ id, action }) => purchasingService.orderAction(id, action));
}

export function useOrderReasonMutation() {
  return useSparepartMutation<
    PurchaseOrderDto,
    { id: string; action: "cancel" | "reject" | "close"; reason: string }
  >(({ id, action, reason }) =>
    purchasingService.orderReasonAction(id, action, reason),
  );
}

export function useApproveOrderMutation() {
  return useSparepartMutation<
    PurchaseOrderDto,
    { id: string; payload: ApprovePurchaseOrderDto }
  >(({ id, payload }) => purchasingService.approveOrder(id, payload));
}

export function useReceiveGoodsMutation() {
  return useSparepartMutation<GoodsReceiptDto, WithFiles<CreateGoodsReceiptDto>>(
    async ({ files, ...payload }) =>
      purchasingService.receiveGoods({
        ...payload,
        attachmentIds: await attachmentService.uploadAll(
          files,
          "DELIVERY_ORDER_DOCUMENT",
        ),
      }),
  );
}

// ---------------------------------------------------------------- tagihan & bayar

export function useCreateInvoiceMutation() {
  return useSparepartMutation<
    SupplierInvoiceDto,
    WithFiles<CreateSupplierInvoiceDto>
  >(async ({ files, ...payload }) =>
    purchasingService.createInvoice({
      ...payload,
      attachmentIds: await attachmentService.uploadAll(
        files,
        "SUPPLIER_INVOICE_DOCUMENT",
      ),
    }),
  );
}

export function useInvoiceReasonMutation() {
  return useSparepartMutation<
    SupplierInvoiceDto,
    { id: string; action: "release" | "cancel"; reason: string }
  >(({ id, action, reason }) =>
    purchasingService.invoiceReasonAction(id, action, reason),
  );
}

export function usePayInvoiceMutation() {
  return useSparepartMutation<
    SupplierInvoiceDto,
    { id: string; payload: WithFiles<CreateSupplierPaymentDto> }
  >(async ({ id, payload: { files, ...payload } }) =>
    purchasingService.pay(id, {
      ...payload,
      attachmentIds: await attachmentService.uploadAll(files, "PAYMENT_PROOF"),
    }),
  );
}

export function useVoidPaymentMutation() {
  return useSparepartMutation<
    SupplierInvoiceDto,
    { paymentId: string; reason: string }
  >(({ paymentId, reason }) => purchasingService.voidPayment(paymentId, reason));
}

// ---------------------------------------------------------------- katalog & penjualan ban

export function useCreateInventoryItemMutation() {
  return useSparepartMutation<InventoryItemDto, CreateInventoryItemDto>(
    (payload) => inventoryService.createItem(payload),
  );
}

/** Finance: harga jual, pembeli & bukti penjualan ban AFKIR */
export function useRecordTireSaleMutation() {
  return useSparepartMutation<
    TireActionResultDto,
    { tireId: string; payload: WithFiles<DisposeTireDto> }
  >(async ({ tireId, payload: { files, ...payload } }) =>
    tireService.recordSale(tireId, {
      ...payload,
      attachmentIds: await attachmentService.uploadAll(files, "TIRE_SALE_PROOF"),
    }),
  );
}
