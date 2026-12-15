// src/components/tireInventory/TireInventoryTableBody.tsx
import { TableBody, TableEmptyRow } from "@/components/common";
import type { TireInventoryTableBodyProps } from "@/types/TireInventoryView";
import TireInventoryTableRow from "./TireInventoryTableRow";

export default function TireInventoryTableBody({
  rows,
  canViewFinancials,
  canCompleteRetread,
  canDisposeTire,
  lifecycleRecords,
  onSelectLifecycle,
  onOpenDisposal,
  onReturnFromRetread,
  onRequestSale,
}: TireInventoryTableBodyProps) {
  return (
    <TableBody>
      {rows.map((tire) => {
        const lifecycleMatch = lifecycleRecords.find(
          (r) => r.tireId === tire.id,
        );
        return (
          <TireInventoryTableRow
            key={tire.id}
            tire={tire}
            canViewFinancials={canViewFinancials}
            canCompleteRetread={canCompleteRetread}
            canDisposeTire={canDisposeTire}
            lifecycleMatch={lifecycleMatch}
            onSelectLifecycle={onSelectLifecycle}
            onOpenDisposal={onOpenDisposal}
            onReturnFromRetread={onReturnFromRetread}
            onRequestSale={onRequestSale}
          />
        );
      })}

      {rows.length === 0 && (
        <TableEmptyRow
          colSpan={canViewFinancials ? 9 : 8}
          message="Tidak ada ban gudang yang cocok dengan kriteria pencarian / filter."
        />
      )}
    </TableBody>
  );
}
