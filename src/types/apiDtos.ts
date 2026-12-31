// src/types/apiDtos.ts
// Alias DTO BE (hasil openapi-typescript) yang dipakai adapter API ➔ view model
import type { components } from "@/types/api-schema";

type Schemas = components["schemas"];

export type ChassisAxleConfigDto = NonNullable<
  Schemas["UpdateChassisDto"]["axleConfig"]
>;
export type AtmsStatusDto = Schemas["AtmsStatusDto"];
export type AtmsSyncRunDto = Schemas["AtmsSyncRunDto"];
export type OdometerSourceDto = Schemas["OdometerSource"];

export type TireDto = Schemas["TireResponseDto"];
export type UpdateTireDto = Schemas["UpdateTireDto"];
export type TireEventDto = Schemas["TireEventResponseDto"];
export type TireStatusCountsDto = Schemas["TireStatusCountsDto"];
export type RequestTireSaleDto = Schemas["RequestTireSaleDto"];
export type DisposeTireDto = Schemas["DisposeTireDto"];
export type TireBrandDto = Schemas["TireBrandResponseDto"];
export type BrandTierDto = Schemas["BrandTier"];
export type CreateTireBrandDto = Schemas["CreateTireBrandDto"];
export type UpdateTireBrandDto = Schemas["UpdateTireBrandDto"];
export type TireActionResultDto = Schemas["TireActionResultDto"];
export type MountTireDto = Schemas["MountTireDto"];
export type UnmountTireDto = Schemas["UnmountTireDto"];
export type MoveTireDto = Schemas["MoveTireDto"];
export type ReplaceTireDto = Schemas["ReplaceTireDto"];
export type MechanicOverrideDto = Schemas["MechanicOverrideDto"];
export type CreateTireInspectionDto = Schemas["CreateTireInspectionDto"];
export type TireInspectionDto = Schemas["TireInspectionResponseDto"];
export type UnitRefDto = Schemas["UnitRefDto"];
export type RetreadStatus = Schemas["RetreadStatus"];

export type MonthlyAuditDto = Schemas["MonthlyAuditResponseDto"];
export type ComplianceItemDto = Schemas["ComplianceItemDto"];
export type ComplianceMonthDto = Schemas["ComplianceMonthDto"];
export type AuditVehicleRefDto = Schemas["AuditVehicleRefDto"];
export type PlanAuditDto = Schemas["PlanAuditDto"];
export type ExtendAuditDto = Schemas["ExtendAuditDto"];

export type FleetDashboardDto = Schemas["FleetDashboardDto"];
export type DashboardTruckDto = Schemas["DashboardTruckDto"];
export type WheelSlotDto = Schemas["WheelSlotDto"];
export type LatestBapDto = Schemas["LatestBapDto"];

// ---------------------------------------------------------------- Inventory sparepart
export type PriceBasisDto = Schemas["PriceBasis"];
export type InventoryUnitDto = Schemas["InventoryUnit"];
export type StockStatusDto = Schemas["StockStatus"];
export type InventoryCategoryDto = Schemas["InventoryCategoryResponseDto"];
export type InventoryItemDto = Schemas["InventoryItemResponseDto"];
export type UpdateInventoryItemDto = Schemas["UpdateInventoryItemDto"];
export type CreateInventoryItemDto = Schemas["CreateInventoryItemDto"];
export type InventoryItemKind = InventoryItemDto["kind"];
export type ItemPriceDto = Schemas["ItemPriceResponseDto"];
export type CreateItemPriceDto = Schemas["CreateItemPriceDto"];
export type StockMovementDto = Schemas["StockMovementResponseDto"];
export type StockMovementTypeDto = Schemas["StockMovementType"];
export type IssueStockDto = Schemas["IssueStockDto"];
export type AdjustStockDto = Schemas["AdjustStockDto"];
export type SupplierDto = Schemas["SupplierResponseDto"];
export type SupplierCategoryDto = Schemas["SupplierCategory"];
export type CreateSupplierDto = Schemas["CreateSupplierDto"];
export type UpdateSupplierDto = Schemas["UpdateSupplierDto"];

// ---------------------------------------------------------------- Servis berkala
export type ServiceDueStatusDto = Schemas["ServiceDueStatus"];
export type ServiceDueDto = Schemas["ServiceDueDto"];
export type ServicePlanDto = Schemas["ServicePlanResponseDto"];
export type FleetServiceStatusDto = Schemas["FleetServiceStatusDto"];
export type RecordServiceWorkDto = Schemas["RecordServiceWorkDto"];
export type ServiceWorkResultDto = Schemas["ServiceWorkResponseDto"];
export type CreateServiceRecordDto = Schemas["CreateServiceRecordDto"];

// ---------------------------------------------------------------- Pembelian (PO → DO → tagihan → bayar)
export type AttachmentCategoryDto = Schemas["AttachmentCategory"];
export type AttachmentDto = Schemas["AttachmentResponseDto"];
export type PurchaseOrderStatusDto = Schemas["PurchaseOrderStatus"];
export type PurchaseOrderDto = Schemas["PurchaseOrderResponseDto"];
export type PurchaseOrderLineDto = Schemas["PurchaseOrderLineDto"];
export type CreatePurchaseOrderDto = Schemas["CreatePurchaseOrderDto"];
export type UpdatePurchaseOrderDto = Schemas["UpdatePurchaseOrderDto"];
export type ApprovePurchaseOrderDto = Schemas["ApprovePurchaseOrderDto"];
export type PurchaseOrderLinePriceDto = Schemas["PurchaseOrderLinePriceDto"];
export type PurchaseRequestStatusDto = Schemas["PurchaseRequestStatus"];
export type PurchaseRequestDto = Schemas["PurchaseRequestResponseDto"];
export type PurchaseRequestLineDto = Schemas["PurchaseRequestLineDto"];
export type CreatePurchaseRequestDto = Schemas["CreatePurchaseRequestDto"];
export type UpdatePurchaseRequestDto = Schemas["UpdatePurchaseRequestDto"];
export type GoodsReceiptDto = Schemas["GoodsReceiptResponseDto"];
export type CreateGoodsReceiptDto = Schemas["CreateGoodsReceiptDto"];
export type PurchaseSuggestionDto = Schemas["PurchaseSuggestionDto"];
export type SupplierInvoiceStatusDto = Schemas["SupplierInvoiceStatus"];
export type InvoiceDueStateDto = Schemas["InvoiceDueState"];
export type SupplierInvoiceDto = Schemas["SupplierInvoiceResponseDto"];
export type CreateSupplierInvoiceDto = Schemas["CreateSupplierInvoiceDto"];
export type PaymentMethodDto = Schemas["PaymentMethod"];
export type CreateSupplierPaymentDto = Schemas["CreateSupplierPaymentDto"];
export type PayablesSummaryDto = Schemas["PayablesSummaryDto"];
export type PurchaseRecapDto = Schemas["PurchaseRecapDto"];

// ---------------------------------------------------------------- Pengguna & log aktivitas
export type UserDto = Schemas["UserResponseDto"];
export type CreateUserDto = Schemas["CreateUserDto"];
export type UpdateUserDto = Schemas["UpdateUserDto"];
export type DivisionHeadDto = Schemas["DivisionHeadDto"];
export type AuditLogDto = Schemas["AuditLogResponseDto"];
export type AuditLogModuleDto = Schemas["AuditLogModule"];

// ---------------------------------------------------------------- BAP, sasis & SPK bengkel
export type ChassisDto = Schemas["ChassisResponseDto"];
export type HookChassisDto = Schemas["HookChassisDto"];
export type VehicleInspectionDto = Schemas["VehicleInspectionResponseDto"];
export type VehicleInspectionStatusDto = Schemas["VehicleInspectionStatus"];
export type CreateVehicleInspectionDto = Schemas["CreateVehicleInspectionDto"];
export type UpdateVehicleInspectionDto = Schemas["UpdateVehicleInspectionDto"];
export type ReviseVehicleInspectionDto = Schemas["ReviseVehicleInspectionDto"];
export type BapActivityDto = Schemas["BapActivityDto"];
export type BapChangeDto = Schemas["BapChangeDto"];
export type WorkOrderDto = Schemas["WorkOrderResponseDto"];
export type WorkOrderStatusDto = Schemas["WorkOrderStatus"];
export type WorkOrderItemInputDto = Schemas["WorkOrderItemInputDto"];
export type CreateWorkOrderDto = Schemas["CreateWorkOrderDto"];
export type UpdateWorkOrderDto = Schemas["UpdateWorkOrderDto"];
export type CompleteWorkOrderDto = Schemas["CompleteWorkOrderDto"];
