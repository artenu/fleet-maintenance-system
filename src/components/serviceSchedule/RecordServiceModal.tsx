// src/components/serviceSchedule/RecordServiceModal.tsx
import { useState, type FormEvent } from "react";
import { Button, Modal } from "@/components/common";
import { Checkbox, DateInput, NumberInput, TextArea } from "@/components/forms";
import { useRecordServiceWorkMutation } from "@/hooks/mutations";
import type { FleetServiceStatusDto, ServiceDueDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { getTodayDateOnly } from "@/utils/dateLabels";
import { formatQty } from "@/utils/sparepart";
import ServiceJobList from "./ServiceJobList";
import { formatKm } from "./serviceText";

interface RecordServiceModalProps {
  rig: FleetServiceStatusDto;
  notify: Notify;
  onClose: () => void;
}

const isDue = (job: ServiceDueDto): boolean => job.status === "OVERDUE" || job.status === "DUE_SOON";

/** Catat servis: centang beberapa pekerjaan; barang keluar & jadwal berikutnya dihitung ulang */
export default function RecordServiceModal({ rig, notify, onClose }: RecordServiceModalProps) {
  const record = useRecordServiceWorkMutation();
  const today = getTodayDateOnly();
  const [quantities, setQuantities] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      rig.items.filter((job) => isDue(job) && job.stockSufficient).map((job) => [job.plan.id, job.plan.standardQuantity]),
    ),
  );
  const [date, setDate] = useState(today);
  const [odometerKm, setOdometerKm] = useState<number | null>(rig.currentKm);
  const [notes, setNotes] = useState("");

  const chosen = rig.items.filter((job) => quantities[job.plan.id] !== undefined);
  const isToday = date === today;
  const odometerError =
    isToday && odometerKm && rig.currentKm && odometerKm < rig.currentKm
      ? `Tidak boleh lebih kecil dari odometer terakhir (${formatKm(rig.currentKm)})`
      : undefined;
  const isValid = !odometerError && chosen.length > 0 && chosen.every((job) => (quantities[job.plan.id] ?? 0) > 0);

  /** Tanggal lampau: odometer hari ini tidak berlaku, jadi dikosongkan */
  const changeDate = (next: string) => {
    setDate(next);
    if (next === today) {
      setOdometerKm((km) => km || rig.currentKm);
    } else {
      setOdometerKm((km) => (km === rig.currentKm ? null : km));
    }
  };

  const toggle = (job: ServiceDueDto) =>
    setQuantities((prev) => {
      if (prev[job.plan.id] === undefined) {
        return { ...prev, [job.plan.id]: job.plan.standardQuantity };
      }
      return Object.fromEntries(Object.entries(prev).filter(([planId]) => planId !== job.plan.id));
    });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isValid) {
      return;
    }
    // tidak diubah: biarkan BE memakai pembacaan terbarunya sendiri
    const isUnchanged = isToday && odometerKm === rig.currentKm;
    record.mutate(
      {
        vehicleId: rig.vehicle.id,
        date,
        odometerKm: odometerKm && odometerKm > 0 && !isUnchanged ? odometerKm : undefined,
        notes: notes || undefined,
        jobs: chosen.map((job) => ({ servicePlanId: job.plan.id, quantity: quantities[job.plan.id] })),
      },
      {
        onSuccess: (result) => {
          notify("success", `Servis ${rig.vehicle.unitCode} tercatat`, `${result.movements.length} barang keluar dari gudang.`);
          onClose();
        },
        onError: (error) => notify("warning", "Servis gagal dicatat", error.message),
      },
    );
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Catat servis · ${rig.vehicle.unitCode}`}
      description="Barang keluar dari gudang dan jadwal berikutnya dihitung ulang. Semua atau tidak sama sekali."
      size="2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <DateInput label="Tanggal servis" max={today} value={date} onChange={(e) => changeDate(e.target.value)} required />
          <NumberInput label="Odometer truk" suffixText="KM" value={odometerKm} onChange={setOdometerKm} error={odometerError} helperText={isToday ? "Odometer truk ikut diperbarui jika lebih baru" : "Kosong: diambil dari odometer tercatat pada tanggal itu"} />
        </div>
        <ServiceJobList
          jobs={rig.items}
          renderLeading={(job) => (
            <Checkbox checked={quantities[job.plan.id] !== undefined} onChange={() => toggle(job)} aria-label={`Pilih ${job.plan.name}`} />
          )}
          renderTrailing={(job) =>
            quantities[job.plan.id] !== undefined ? (
              <div className="w-32 shrink-0">
                <NumberInput
                  allowDecimals
                  suffixText={formatQty(0, job.plan.item.unit).replace(/^0 /, "")}
                  value={quantities[job.plan.id]}
                  onChange={(v) => setQuantities((prev) => ({ ...prev, [job.plan.id]: v }))}
                  helperText={`Stok ${formatQty(job.plan.item.stockQuantity, job.plan.item.unit)}`}
                />
              </div>
            ) : null
          }
        />
        <TextArea label="Catatan (opsional)" rows={2} placeholder="mis. Servis 10.000 KM" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-sm text-slate-600">{chosen.length} pekerjaan dipilih</span>
          <div className="flex gap-2">
            <Button variant="outline" type="button" onClick={onClose}>
              Batal
            </Button>
            <Button variant="primary" type="submit" isLoading={record.isPending} disabled={!isValid}>
              Simpan servis
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
