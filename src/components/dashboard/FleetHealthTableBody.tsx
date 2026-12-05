// src/components/dashboard/FleetHealthTableBody.tsx
import { TableBody, TableEmptyRow } from "@/components/common";
import type { FleetHealthTableBodyProps } from "@/types/FleetHealthDashboardView";
import FleetHealthTableRow from "./FleetHealthTableRow";

export default function FleetHealthTableBody({
  rows,
  canCoupleChassis,
  onSelectTruck,
  onNavigateCoupling,
  onNavigateScheduling,
}: FleetHealthTableBodyProps) {
  return (
    <TableBody>
      {rows.map((item) => (
        <FleetHealthTableRow
          key={item.truck.id}
          item={item}
          canCoupleChassis={canCoupleChassis}
          onSelectTruck={onSelectTruck}
          onNavigateCoupling={onNavigateCoupling}
          onNavigateScheduling={onNavigateScheduling}
        />
      ))}

      {rows.length === 0 && (
        <TableEmptyRow
          colSpan={7}
          message="Tidak ada data armada yang cocok dengan filter atau pencarian Anda."
        />
      )}
    </TableBody>
  );
}
