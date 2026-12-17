// src/components/tireInventory/TireInventoryTableRow.tsx
import { ActionMenu, TableCell, TableRow } from "@/components/common";
import type { TireRowActions } from "@/types/TireInventoryView";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";
import type { TireAsset } from "@/types/TireManagement/tires";
import { formatDayMonthYear } from "@/utils/dateLabels";
import { formatRupiah } from "@/utils/tireDetail";
import {
  buildTireMenuItems,
  getCycleDescription,
  getEntryDate,
  getExpiryText,
  getStockStatus,
  getStockStatusText,
  getTireCycle,
} from "@/utils/tireInventory";
import {
  StatusDotText,
  TireConditionCell,
  TireIdentity,
  TwoLineText,
} from "./TireTableCells";

interface TireInventoryTableRowProps {
  tire: TireAsset;
  record?: TireLifecycleRecord;
  canViewFinancials: boolean;
  actions: TireRowActions;
}

export default function TireInventoryTableRow({
  tire,
  record,
  canViewFinancials,
  actions,
}: TireInventoryTableRowProps) {
  const cycle = getTireCycle(tire, record);
  const isAfkir = getStockStatus(tire) === "AFKIR";
  const expiry = getExpiryText(tire);

  return (
    <TableRow
      onClick={() => actions.onOpenDetail(tire.id)}
      title="Klik untuk lihat riwayat ban"
      className="h-[68px]">
      <TableCell className="px-5!">
        <TireIdentity
          serialNumber={tire.serialNumber}
          detail={`${tire.brand} · ${tire.size}`}
        />
      </TableCell>
      <TableCell>
        <TwoLineText
          title={cycle}
          detail={getCycleDescription(cycle, isAfkir)}
        />
      </TableCell>
      <TableCell>
        <TireConditionCell tire={tire} />
      </TableCell>
      <TableCell>
        <StatusDotText {...getStockStatusText(tire)} />
      </TableCell>
      <TableCell>
        <TwoLineText
          title={formatDayMonthYear(getEntryDate(tire))}
          detail={expiry?.text}
          detailClassName={expiry?.className}
        />
      </TableCell>
      {canViewFinancials && (
        <TableCell className="whitespace-nowrap text-right text-sm font-bold text-slate-900">
          {formatRupiah(tire.purchasePrice)}
        </TableCell>
      )}
      <TableCell className="text-right">
        <ActionMenu
          ariaLabel={`Aksi untuk ${tire.serialNumber}`}
          items={buildTireMenuItems(tire, actions)}
        />
      </TableCell>
    </TableRow>
  );
}
