// src/components/dashboard/FleetHealthTableRow.tsx
import {
  AlertOctagon,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Gauge,
  Link2,
} from "lucide-react";
import { Badge, Button, TableCell, TableRow } from "@/components/common";
import type { FleetHealthTableRowProps } from "@/types/FleetHealthDashboardView";
import { formatThousand } from "@/utils/formatters";

export default function FleetHealthTableRow({
  item,
  canCoupleChassis,
  onSelectTruck,
  onNavigateCoupling,
  onNavigateScheduling,
}: FleetHealthTableRowProps) {
  const { truck, attachedChassis, isGrounded, minPercent } = item;

  return (
    <TableRow
      onClick={() => onSelectTruck(truck.id)}
      title={`Klik baris untuk membuka Digital Twin ${truck.unitCode}`}>
      <TableCell>
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5">
            <span className="font-mono font-black text-xs text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
              {truck.plateNumber}
            </span>
            <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200/60">
              {truck.unitCode}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate max-w-[170px] font-medium">
            {truck.brand}
          </p>
        </div>
      </TableCell>

      <TableCell>
        {attachedChassis ? (
          <div className="space-y-0.5">
            <Badge
              variant="info"
              className="font-bold text-[10px] flex items-center gap-1 w-fit">
              <Link2 size={11} className="shrink-0" />
              <span>{attachedChassis.chassisCode}</span>
            </Badge>
            <span className="text-[11px] text-slate-500 block font-medium">
              {attachedChassis.lengthCategory} • {attachedChassis.wheelCount}{" "}
              Roda
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <Badge variant="neutral" className="text-[10px] font-bold">
              Bobtail (6 Ban)
            </Badge>
            {canCoupleChassis && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigateCoupling();
                }}
                className="text-[10px] font-bold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer">
                + Gandeng
              </button>
            )}
          </div>
        )}
      </TableCell>

      <TableCell>
        <div className="space-y-0.5">
          <span className="font-bold text-slate-900 block truncate max-w-[140px] text-xs">
            {truck.driver}
          </span>
          <span className="text-[11px] font-medium text-slate-500 font-mono flex items-center gap-1">
            <Gauge size={12} className="text-slate-400 shrink-0" />
            <span>{formatThousand(truck.currentOdometer)} KM</span>
          </span>
        </div>
      </TableCell>

      <TableCell>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {item.criticalTiresCount > 0 ? (
              <Badge variant="danger" pulse className="text-[10px] font-bold">
                {item.criticalTiresCount} Ban Kritis
              </Badge>
            ) : (
              <Badge variant="success" className="text-[10px] font-bold">
                {item.tiresCount} Ban Prima
              </Badge>
            )}
          </div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1 font-medium">
            <span>Tapak min:</span>
            <strong
              className={`font-mono font-bold ${
                minPercent < 40 ? "text-rose-600" : "text-emerald-700"
              }`}>
              {minPercent}%
            </strong>
          </div>
        </div>
      </TableCell>

      <TableCell>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNavigateScheduling?.();
          }}
          title="Buka detail jadwal audit di menu Scheduling"
          className="text-left space-y-1 cursor-pointer group">
          {item.isAuditOverdue ? (
            <Badge
              variant="danger"
              icon={CalendarClock}
              pulse
              className="text-[10px] font-bold">
              Overdue ({truck.auditSchedule?.nextAuditSchedule || "-"})
            </Badge>
          ) : (
            <span className="text-[11px] text-slate-600 group-hover:text-blue-700 font-medium flex items-center gap-1">
              <CalendarClock
                size={13}
                className="text-slate-400 group-hover:text-blue-600 shrink-0"
              />
              <span>
                {truck.auditSchedule?.rescheduledTo ||
                  truck.auditSchedule?.nextAuditSchedule ||
                  "-"}
              </span>
            </span>
          )}
          <div className="flex items-center gap-1 text-[10px] font-bold">
            <span
              className={
                truck.auditSchedule?.tireInspectionCompletedAt
                  ? "text-emerald-700"
                  : "text-slate-400"
              }>
              Ban {truck.auditSchedule?.tireInspectionCompletedAt ? "✔" : "⏳"}
            </span>
            <span className="text-slate-300">•</span>
            <span
              className={
                truck.auditSchedule?.vehicleInspectionCompletedAt
                  ? "text-emerald-700"
                  : "text-slate-400"
              }>
              BAP{" "}
              {truck.auditSchedule?.vehicleInspectionCompletedAt ? "✔" : "⏳"}
            </span>
          </div>
        </button>
      </TableCell>

      <TableCell>
        {isGrounded ? (
          <Badge
            variant="danger"
            icon={AlertOctagon}
            pulse
            className="font-extrabold text-[10px] py-1 px-2.5">
            Di BENGKEL
          </Badge>
        ) : (
          <Badge
            variant="success"
            icon={CheckCircle2}
            className="font-extrabold text-[10px] py-1 px-2.5">
            SIAP JALAN
          </Badge>
        )}
      </TableCell>

      <TableCell className="text-right">
        <div className="flex items-center justify-end">
          <Button
            variant="outline"
            size="sm"
            icon={ArrowUpRight}
            iconPosition="right"
            onClick={(e) => {
              e.stopPropagation();
              onSelectTruck(truck.id);
            }}
            className="border-slate-300 text-slate-700 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition font-bold text-xs"
            title="Buka Denah Roda & Manajemen Ban di Digital Twin">
            View
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
