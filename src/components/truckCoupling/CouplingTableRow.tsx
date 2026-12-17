// src/components/truckCoupling/CouplingTableRow.tsx
import { ActionMenu, TableCell, TableRow } from "@/components/common";
import type { ActionMenuItem } from "@/types/components/common/commonTypes";
import type {
  CouplingRow,
  CouplingRowActions,
} from "@/types/TruckCouplingView/TruckCouplingViewTypes";
import { formatKm } from "@/utils/tireDetail";
import {
  getDriverName,
  getTireProgressText,
} from "@/utils/truckCoupling/couplingRows";
import ChassisAxleCell from "./ChassisAxleCell";

const CELL = "py-1.5! text-sm whitespace-nowrap";

const Muted = ({ children }: { children: string }) => (
  <span className="text-slate-500">{children}</span>
);

function TruckText({ truck, chassis }: CouplingRow) {
  if (!truck) {
    return (
      <Muted>
        {chassis?.status === "UNDER_REPAIR" ? "Di bengkel" : "Standby di pool"}
      </Muted>
    );
  }
  return (
    <span className="inline-flex gap-2">
      <strong className="font-bold text-slate-900">{truck.unitCode}</strong>
      <Muted>{truck.plateNumber}</Muted>
    </span>
  );
}

function ChassisText({ chassis }: CouplingRow) {
  if (!chassis) {
    return <Muted>Tanpa sasis</Muted>;
  }
  return (
    <span className="inline-flex gap-2">
      <span className="font-semibold text-slate-900">
        {chassis.chassisCode}
      </span>
      <Muted>{chassis.lengthCategory.toLowerCase()}</Muted>
    </span>
  );
}

function TireProgress({ row }: { row: CouplingRow }) {
  const isComplete = row.installedTires >= row.expectedTires;
  return (
    <span className={isComplete ? "" : "text-amber-800"}>
      <strong className="font-semibold">
        {row.installedTires}/{row.expectedTires}
      </strong>{" "}
      {getTireProgressText(row)}
    </span>
  );
}

function getMenuItems(
  { truck, chassis }: CouplingRow,
  { onHook, onUncouple }: CouplingRowActions,
): ActionMenuItem[] {
  if (!truck) {
    return [];
  }
  const items: ActionMenuItem[] = [];
  if (onHook) {
    items.push({
      label: chassis ? "Ganti sasis" : "Rangkai sasis",
      onSelect: () => onHook(truck.id),
    });
  }
  if (chassis && onUncouple) {
    items.push({
      label: "Lepas sasis",
      tone: "danger",
      onSelect: () => onUncouple(truck.id),
    });
  }
  return items;
}

interface CouplingTableRowProps {
  row: CouplingRow;
  actions: CouplingRowActions;
  hasMenuColumn: boolean;
  isSaving: boolean;
}

export default function CouplingTableRow({
  row,
  actions,
  hasMenuColumn,
  isSaving,
}: CouplingTableRowProps) {
  const { truck, chassis } = row;
  const menuItems = getMenuItems(row, actions);
  return (
    <TableRow className="h-[42px]">
      <TableCell className={`${CELL} pl-5!`}>
        <TruckText {...row} />
      </TableCell>
      <TableCell className={CELL}>
        {truck && (getDriverName(truck) ?? <Muted>Belum ada sopir</Muted>)}
      </TableCell>
      <TableCell className={CELL}>
        <ChassisText {...row} />
      </TableCell>
      <TableCell className={CELL}>
        {chassis && (
          <ChassisAxleCell
            chassis={chassis}
            isSaving={isSaving}
            onChangeAxle={actions.onChangeAxle}
          />
        )}
      </TableCell>
      <TableCell className={CELL}>
        <TireProgress row={row} />
      </TableCell>
      <TableCell className={`${CELL} pr-5! text-right tabular-nums`}>
        {truck &&
          (truck.currentOdometer > 0 ? (
            formatKm(truck.currentOdometer)
          ) : (
            <Muted>Belum ada</Muted>
          ))}
      </TableCell>
      {hasMenuColumn && (
        <TableCell className={`${CELL} text-right`}>
          {truck && menuItems.length > 0 && (
            <ActionMenu
              items={menuItems}
              ariaLabel={`Aksi untuk ${truck.unitCode}`}
              disabled={isSaving}
            />
          )}
        </TableCell>
      )}
    </TableRow>
  );
}
