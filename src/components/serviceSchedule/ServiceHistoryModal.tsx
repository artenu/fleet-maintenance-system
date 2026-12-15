// src/components/serviceSchedule/ServiceHistoryModal.tsx
import { useState, type FormEvent } from "react";
import { Button, Modal } from "@/components/common";
import { Checkbox, DateInput, NumberInput, TextArea } from "@/components/forms";
import { useRecordServiceHistoryMutation } from "@/hooks/mutations";
import type { FleetServiceStatusDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { getTodayDateOnly } from "@/utils/dateLabels";
import ServiceJobList from "./ServiceJobList";

interface ServiceHistoryModalProps {
  rig: FleetServiceStatusDto;
  notify: Notify;
  onClose: () => void;
}

/** Isi servis terakhir (sebelum aplikasi dipakai / di bengkel luar): tanpa mengurangi stok */
export default function ServiceHistoryModal({ rig, notify, onClose }: ServiceHistoryModalProps) {
  const save = useRecordServiceHistoryMutation();
  const today = getTodayDateOnly();
  const [picked, setPicked] = useState<Set<string>>(
    () => new Set(rig.items.filter((job) => job.status === "NO_RECORD").map((job) => job.plan.id)),
  );
  const [date, setDate] = useState(today);
  const [odometerKm, setOdometerKm] = useState<number | null>(null);
  const [notes, setNotes] = useState("");

  const toggle = (planId: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(planId)) {
        next.delete(planId);
      } else {
        next.add(planId);
      }
      return next;
    });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const jobs = rig.items.filter((job) => picked.has(job.plan.id));
    if (jobs.length === 0) {
      return;
    }
    save.mutate(
      jobs.map((job) => ({
        servicePlanId: job.plan.id,
        vehicleId: job.plan.target === "TRACTOR_HEAD" ? job.unitId : undefined,
        chassisId: job.plan.target === "CHASSIS" ? job.unitId : undefined,
        doneDate: date,
        odometerKm: job.plan.target === "TRACTOR_HEAD" && odometerKm ? odometerKm : undefined,
        notes: notes || undefined,
      })),
      {
        onSuccess: () => {
          notify("success", `Servis terakhir ${rig.vehicle.unitCode} tersimpan`, `${jobs.length} pekerjaan, stok tidak berkurang.`);
          onClose();
        },
        onError: (error) => notify("warning", "Servis terakhir gagal disimpan", error.message),
      },
    );
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Isi servis terakhir · ${rig.vehicle.unitCode}`}
      description="Untuk servis sebelum aplikasi dipakai atau di bengkel luar. Stok gudang tidak berkurang."
      size="2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <DateInput label="Tanggal servis" max={today} value={date} onChange={(e) => setDate(e.target.value)} required />
          <NumberInput label="KM saat servis (opsional)" suffixText="KM" value={odometerKm} onChange={setOdometerKm} helperText="Kosong: diambil dari odometer tercatat pada tanggal itu" />
        </div>
        <ServiceJobList
          jobs={rig.items}
          renderLeading={(job) => (
            <Checkbox checked={picked.has(job.plan.id)} onChange={() => toggle(job.plan.id)} aria-label={`Pilih ${job.plan.name}`} />
          )}
        />
        <TextArea label="Catatan (opsional)" rows={2} placeholder="mis. Servis di bengkel resmi Hino" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-sm text-slate-600">{picked.size} pekerjaan dipilih</span>
          <div className="flex gap-2">
            <Button variant="outline" type="button" onClick={onClose}>
              Batal
            </Button>
            <Button variant="primary" type="submit" isLoading={save.isPending} disabled={picked.size === 0}>
              Simpan
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
