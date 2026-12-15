// src/components/tireInventory/TireInventoryTableRow.tsx
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  Flame,
  Gavel,
  HandCoins,
  RefreshCw,
  Warehouse,
} from "lucide-react";
import { Button, TableCell, TableRow } from "@/components/common";
import { getTireCasingBadge } from "@/constants/tireInventory";
import type { TireInventoryTableRowProps } from "@/types/TireInventoryView";
import {
  calculateTireExpiryInfo,
  getConditionText,
  getRetreadStage,
} from "@/utils/tireManagement";

export default function TireInventoryTableRow({
  tire,
  canViewFinancials,
  canCompleteRetread,
  canDisposeTire,
  lifecycleMatch,
  onSelectLifecycle,
  onOpenDisposal,
  onReturnFromRetread,
  onRequestSale,
}: TireInventoryTableRowProps) {
  const isAfkir =
    tire.currentPosition === "AFKIR" || tire.retreadStatus === "AFKIR";
  const isVulkanisir = tire.currentPosition === "VULKANISIR";
  const canClickRow = Boolean(lifecycleMatch && onSelectLifecycle);
  const retreadStage = getRetreadStage(tire);
  const expiryInfo = calculateTireExpiryInfo(tire);

  return (
    <TableRow
      onClick={
        lifecycleMatch && onSelectLifecycle
          ? () => onSelectLifecycle(lifecycleMatch)
          : undefined
      }
      title={
        canClickRow
          ? `Klik baris untuk membuka Timeline ${tire.serialNumber}`
          : undefined
      }>
      <TableCell className="font-black text-slate-900 tracking-wide">
        {tire.serialNumber}
      </TableCell>
      <TableCell className="font-semibold text-slate-700">
        {tire.brand}
      </TableCell>
      <TableCell className="text-slate-600">{tire.size}</TableCell>
      <TableCell>{getTireCasingBadge(tire.retreadStatus)}</TableCell>
      <TableCell className="font-black text-slate-800">
        <div className="flex items-center gap-1.5">
          {tire.conditionState ? (
            <ClipboardCheck size={13} className="text-amber-600" />
          ) : (
            <CheckCircle2 size={13} className="text-emerald-600" />
          )}
          <span className={tire.conditionState ? "text-amber-700" : ""}>
            {getConditionText(tire)}
          </span>
        </div>
      </TableCell>
      <TableCell>
        {isAfkir ? (
          <div className="space-y-0.5">
            <span className="inline-flex items-center gap-1 font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200 text-[11px]">
              <Flame size={12} />
              Area Afkir / Scrap
            </span>
            {tire.disposalReason && (
              <span className="block text-[10px] text-rose-600 max-w-[200px] truncate">
                {tire.disposalReason}
              </span>
            )}
            {tire.saleRequestedAt && (
              <span className="block text-[11px] font-bold text-amber-700">
                Sudah diajukan jual, menunggu Finance
              </span>
            )}
          </div>
        ) : isVulkanisir ? (
          <div className="space-y-0.5">
            <span className="inline-flex items-center gap-1 font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 text-[11px]">
              <RefreshCw size={12} />
              {retreadStage.label}
            </span>
            <span className="block text-[11px] text-slate-500">
              {retreadStage.detail}
            </span>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 text-[11px]">
            <Warehouse size={12} />
            {tire.currentPosition} (Siap Pakai)
          </span>
        )}
      </TableCell>
      <TableCell className="text-slate-500 font-medium">
        <div className="space-y-0.5 text-[11px]">
          <div className="flex items-center gap-1">
            <Clock size={11} className="text-slate-400" />
            <span>
              {tire.warehouseEntryDate || tire.lastInspectionDate || "-"}
            </span>
          </div>
          {expiryInfo.expiryDate && (
            <span
              className={`block text-[10px] font-bold ${
                expiryInfo.isExpired
                  ? "text-rose-600"
                  : expiryInfo.isExpiringSoon
                    ? "text-amber-600"
                    : "text-slate-400"
              }`}>
              Exp (5 Thn): {expiryInfo.expiryDate}
            </span>
          )}
        </div>
      </TableCell>
      {canViewFinancials && (
        <TableCell className="text-right font-black text-slate-900">
          {tire.purchasePrice
            ? `Rp ${tire.purchasePrice.toLocaleString("id-ID")}`
            : "-"}
        </TableCell>
      )}
      <TableCell className="text-right">
        <div className="inline-flex items-center justify-end gap-1.5">
          {isVulkanisir && onReturnFromRetread && canCompleteRetread && (
            <Button
              size="sm"
              variant="outline"
              icon={RefreshCw}
              onClick={(e) => {
                e.stopPropagation();
                onReturnFromRetread(tire.id);
              }}
              className="text-[11px] border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100">
              Selesai Retread
            </Button>
          )}
          {isAfkir && onRequestSale && !tire.saleRequestedAt && (
            <Button
              size="sm"
              variant="outline"
              icon={HandCoins}
              onClick={(e) => {
                e.stopPropagation();
                onRequestSale(tire);
              }}
              className="text-[11px] whitespace-nowrap">
              Ajukan jual
            </Button>
          )}
          {isAfkir && lifecycleMatch && onOpenDisposal && canDisposeTire && (
            <Button
              size="sm"
              variant="danger"
              icon={Gavel}
              onClick={(e) => {
                e.stopPropagation();
                onOpenDisposal(lifecycleMatch);
              }}
              className="text-[11px]">
              Status Akhir
            </Button>
          )}
          {lifecycleMatch && onSelectLifecycle && (
            <Button
              size="sm"
              variant="outline"
              icon={Eye}
              onClick={(e) => {
                e.stopPropagation();
                onSelectLifecycle(lifecycleMatch);
              }}
              className="text-[11px]">
              Timeline
            </Button>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}
