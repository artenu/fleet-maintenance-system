// src/utils/auth/permissions.ts
// Single Source of Truth untuk RBAC Frontend sesuai api_contract_fms.md v0.7.0 (§3–§6)
import { type UserRole } from "@/types/auth/auth";

export interface RolePermissions {
  canViewFinancials: boolean;
  canCoupleChassis: boolean;
  canOperateWorkshopTires: boolean;
  canOverrideTire: boolean;
  canInspectTires: boolean;
  canSubmitBap: boolean;
  canApproveBap: boolean;
  canRescheduleAudit: boolean;
  canReceiveTires: boolean;
  canCompleteRetread: boolean;
  canAfkirWarehouseTire: boolean;
  canDisposeScrapped: boolean;
  canDisposeSold: boolean;
  canDisposeTire: boolean;
  canRegisterMasterFleet: boolean;
}

const ADMIN_ONLY: ReadonlySet<UserRole> = new Set(["ADMIN"]);
const FINANCIAL_ROLES: ReadonlySet<UserRole> = new Set(["ADMIN", "FINANCE"]);
const HEAD_MECHANIC_OR_ADMIN: ReadonlySet<UserRole> = new Set([
  "ADMIN",
  "HEAD_MECHANIC",
]);
const INSPECTION_AND_BAP_ROLES: ReadonlySet<UserRole> = new Set([
  "ADMIN",
  "HEAD_MECHANIC",
  "SURVEYOR",
]);
const RECEIVE_TIRE_ROLES: ReadonlySet<UserRole> = new Set([
  "ADMIN",
  "WAREHOUSE_ADMIN",
  "FINANCE",
]);
const WAREHOUSE_AFKIR_ROLES: ReadonlySet<UserRole> = new Set([
  "ADMIN",
  "HEAD_MECHANIC",
  "WAREHOUSE_ADMIN",
]);

export function getRolePermissions(role?: UserRole | null): RolePermissions {
  if (!role) {
    return {
      canViewFinancials: false,
      canCoupleChassis: false,
      canOperateWorkshopTires: false,
      canOverrideTire: false,
      canInspectTires: false,
      canSubmitBap: false,
      canApproveBap: false,
      canRescheduleAudit: false,
      canReceiveTires: false,
      canCompleteRetread: false,
      canAfkirWarehouseTire: false,
      canDisposeScrapped: false,
      canDisposeSold: false,
      canDisposeTire: false,
      canRegisterMasterFleet: false,
    };
  }

  const canDisposeScrapped = WAREHOUSE_AFKIR_ROLES.has(role);
  const canDisposeSold = FINANCIAL_ROLES.has(role);

  return {
    canViewFinancials: FINANCIAL_ROLES.has(role),
    canCoupleChassis: HEAD_MECHANIC_OR_ADMIN.has(role),
    canOperateWorkshopTires: HEAD_MECHANIC_OR_ADMIN.has(role),
    canOverrideTire: HEAD_MECHANIC_OR_ADMIN.has(role),
    canInspectTires: INSPECTION_AND_BAP_ROLES.has(role),
    canSubmitBap: INSPECTION_AND_BAP_ROLES.has(role),
    canApproveBap: HEAD_MECHANIC_OR_ADMIN.has(role),
    canRescheduleAudit: HEAD_MECHANIC_OR_ADMIN.has(role),
    canReceiveTires: RECEIVE_TIRE_ROLES.has(role),
    canCompleteRetread: HEAD_MECHANIC_OR_ADMIN.has(role),
    canAfkirWarehouseTire: WAREHOUSE_AFKIR_ROLES.has(role),
    canDisposeScrapped,
    canDisposeSold,
    canDisposeTire: canDisposeScrapped || canDisposeSold,
    canRegisterMasterFleet: ADMIN_ONLY.has(role),
  };
}
