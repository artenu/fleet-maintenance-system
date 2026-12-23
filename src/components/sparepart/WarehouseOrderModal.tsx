// src/components/sparepart/WarehouseOrderModal.tsx
import { useState } from "react";
import { PackageCheck } from "lucide-react";
import { Button } from "@/components/common";
import { usePurchaseOrderQuery } from "@/hooks/queries";
import type { Notify } from "@/types/SparepartView";
import OrderDetailModal from "./OrderDetailModal";
import ReceiveGoodsModal from "./ReceiveGoodsModal";

interface WarehouseOrderModalProps {
  orderId: string;
  canManage: boolean;
  notify: Notify;
  onClose: () => void;
}

const AWAITING = new Set(["APPROVED", "PARTIALLY_RECEIVED"]);

/** Detail PO untuk gudang (tanpa harga): PO dibuat Purchasing, gudang menerima barangnya */
export default function WarehouseOrderModal({ orderId, canManage, notify, onClose }: WarehouseOrderModalProps) {
  const query = usePurchaseOrderQuery(orderId);
  const [isReceiving, setIsReceiving] = useState(false);
  const order = query.data;

  if (order && isReceiving) {
    return <ReceiveGoodsModal order={order} notify={notify} onClose={() => setIsReceiving(false)} />;
  }

  const footer =
    order && canManage && AWAITING.has(order.status) ? (
      <div className="flex w-full justify-end">
        <Button variant="primary" icon={PackageCheck} onClick={() => setIsReceiving(true)}>
          Terima barang
        </Button>
      </div>
    ) : undefined;

  return (
    <OrderDetailModal
      order={order}
      isLoading={query.isLoading}
      error={query.error}
      showPrices={false}
      footer={footer}
      onClose={onClose}
    />
  );
}
