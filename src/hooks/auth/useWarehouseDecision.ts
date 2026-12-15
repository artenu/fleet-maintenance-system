// src/hooks/auth/useWarehouseDecision.ts
// Ajukan PO & stok opname: keputusan Kepala Gudang. Selama belum ada Kepala aktif, staf boleh.
import { useDivisionHeadsQuery } from "@/hooks/queries/useUsersQuery";
import { usePermissions } from "./usePermissions";

export interface WarehouseDecision {
  canDecide: boolean;
  /** Nama Kepala Gudang aktif, untuk pesan ke staf */
  headNames: string;
}

export function useWarehouseDecision(): WarehouseDecision {
  const { canDecideWarehouse, canManageSparepartStock } = usePermissions();
  const isStaff = canManageSparepartStock && !canDecideWarehouse;
  const heads = useDivisionHeadsQuery(isStaff);
  const names = (heads.data ?? [])
    .filter((head) => head.role === "WAREHOUSE_HEAD")
    .map((head) => head.name);
  const hasNoHead = heads.isSuccess && names.length === 0;
  return {
    canDecide: canDecideWarehouse || (isStaff && hasNoHead),
    headNames: names.join(", ") || "Kepala Gudang",
  };
}
