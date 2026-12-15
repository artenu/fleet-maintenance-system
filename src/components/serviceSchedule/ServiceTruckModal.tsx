// src/components/serviceSchedule/ServiceTruckModal.tsx
import { History, Wrench } from "lucide-react";
import { Button, FactCard, Modal } from "@/components/common";
import type { FleetServiceStatusDto } from "@/types/apiDtos";
import ServiceJobList from "./ServiceJobList";
import { formatKm } from "./serviceText";

interface ServiceTruckModalProps {
  rig: FleetServiceStatusDto;
  canRecordWork: boolean;
  canRecordHistory: boolean;
  onRecordWork: () => void;
  onRecordHistory: () => void;
  onClose: () => void;
}

/** Semua pekerjaan servis truk + sasis yang digandeng, paling mendesak dulu */
export default function ServiceTruckModal({
  rig,
  canRecordWork,
  canRecordHistory,
  onRecordWork,
  onRecordHistory,
  onClose,
}: ServiceTruckModalProps) {
  const footer =
    canRecordWork || canRecordHistory ? (
      <div className="flex w-full justify-end gap-2">
        {canRecordHistory && (
          <Button variant="outline" icon={History} onClick={onRecordHistory}>
            Isi servis terakhir
          </Button>
        )}
        {canRecordWork && (
          <Button variant="primary" icon={Wrench} onClick={onRecordWork}>
            Catat servis
          </Button>
        )}
      </div>
    ) : undefined;

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`${rig.vehicle.unitCode} · ${rig.vehicle.plateNumber}`}
      description={`${rig.vehicle.model ?? "Model belum diisi"}${rig.chassis ? ` · menggandeng ${rig.chassis.chassisCode}` : ""}`}
      size="2xl"
      footer={footer}>
      <div className="space-y-5">
        <div className="grid grid-cols-3 gap-3">
          <FactCard label="Odometer" value={formatKm(rig.currentKm)} />
          <FactCard
            label="Terlambat / segera"
            value={`${rig.summary.overdueCount} / ${rig.summary.dueSoonCount}`}
            valueClassName={rig.summary.overdueCount > 0 ? "text-red-700" : "text-slate-900"}
          />
          <FactCard label="Belum ada catatan" value={String(rig.summary.noRecordCount)} sub={
              canRecordHistory
                ? "Isi lewat tombol Isi servis terakhir"
                : "Diisi Admin / Kepala Mekanik"
            }
          />
        </div>
        <ServiceJobList jobs={rig.items} />
      </div>
    </Modal>
  );
}
