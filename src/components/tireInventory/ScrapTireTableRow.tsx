// src/components/tireInventory/ScrapTireTableRow.tsx
import { ActionMenu, Button, TableCell, TableRow } from "@/components/common";
import type { ScrapTireRow, TireRowActions } from "@/types/TireInventoryView";
import { formatDayMonthYear } from "@/utils/dateLabels";
import { formatKm } from "@/utils/tireDetail";
import {
  buildTireMenuItems,
  canRequestSale,
  getScrapStatusText,
} from "@/utils/tireInventory";
import { getConditionText } from "@/utils/tireManagement";
import { StatusDotText, TireIdentity, TwoLineText } from "./TireTableCells";

interface ScrapTireTableRowProps {
  row: ScrapTireRow;
  today: string;
  canViewFinancials: boolean;
  actions: TireRowActions;
}

export default function ScrapTireTableRow({
  row,
  today,
  canViewFinancials,
  actions,
}: ScrapTireTableRowProps) {
  const { record } = row;
  const tire = record.sourceTire;
  // "Ajukan jual" sudah jadi tombol di baris, jadi tidak diulang di menu ⋯
  const { onRequestSale, ...menuActions } = actions;

  return (
    <TableRow
      onClick={() => actions.onOpenDetail(record.tireId)}
      title="Klik untuk lihat riwayat ban"
      className="h-[68px]">
      <TableCell className="px-5!">
        <TireIdentity
          serialNumber={record.serialNumber}
          detail={`${record.brand} · ${row.cycle}`}
        />
      </TableCell>
      <TableCell className="max-w-[260px] text-sm text-slate-700">
        <span className="line-clamp-2" title={row.reason}>
          {row.reason}
        </span>
      </TableCell>
      <TableCell>
        <TwoLineText
          title={formatDayMonthYear(row.markedDate)}
          detail={row.origin && `dari ${row.origin}`}
        />
      </TableCell>
      <TableCell>
        <TwoLineText
          title={formatKm(record.accumulatedKm)}
          detail={`Kondisi ${getConditionText(tire).toLowerCase()}`}
        />
      </TableCell>
      <TableCell className="whitespace-nowrap">
        <StatusDotText {...getScrapStatusText(row, today, canViewFinancials)} />
      </TableCell>
      <TableCell className="text-right">
        <div className="flex items-center justify-end gap-2">
          {onRequestSale && canRequestSale(tire) && (
            <Button
              variant="outline"
              className="whitespace-nowrap"
              onClick={(event) => {
                event.stopPropagation();
                onRequestSale(record.tireId);
              }}>
              Ajukan jual
            </Button>
          )}
          <ActionMenu
            ariaLabel={`Aksi untuk ${record.serialNumber}`}
            items={buildTireMenuItems(tire, menuActions)}
          />
        </div>
      </TableCell>
    </TableRow>
  );
}
