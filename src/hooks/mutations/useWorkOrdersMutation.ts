// Write hooks SPK bengkel. Selesai SPK memotong stok & mengubah jadwal servis → invalidasi sama dengan sparepart.
import { workOrderService } from "@/services";
import type {
  CompleteWorkOrderDto,
  CreateWorkOrderDto,
  UpdateWorkOrderDto,
  WorkOrderDto,
} from "@/types/apiDtos";
import { useSparepartMutation } from "./useSparepartMutation";

export function useCreateWorkOrderMutation() {
  return useSparepartMutation<WorkOrderDto, CreateWorkOrderDto>(
    workOrderService.create,
  );
}

export function useUpdateWorkOrderMutation() {
  return useSparepartMutation<
    WorkOrderDto,
    { id: string; payload: UpdateWorkOrderDto }
  >(({ id, payload }) => workOrderService.update(id, payload));
}

export function useCompleteWorkOrderMutation() {
  return useSparepartMutation<
    WorkOrderDto,
    { id: string; payload: CompleteWorkOrderDto }
  >(({ id, payload }) => workOrderService.complete(id, payload));
}

export function useCancelWorkOrderMutation() {
  return useSparepartMutation<WorkOrderDto, { id: string; reason: string }>(
    ({ id, reason }) => workOrderService.cancel(id, reason),
  );
}

export function useWorkOrderLaborCostMutation() {
  return useSparepartMutation<WorkOrderDto, { id: string; laborCost: string }>(
    ({ id, laborCost }) => workOrderService.setLaborCost(id, laborCost),
  );
}
