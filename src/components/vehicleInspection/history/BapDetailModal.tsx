// src/components/vehicleInspection/history/BapDetailModal.tsx
import { Printer } from "lucide-react";
import { Button, Modal } from "@/components/common";
import { LabeledValue, StatusBadge } from "@/components/sparepart";
import { usePermissions } from "@/hooks/auth";
import { useBapPrint } from "@/hooks/inspection";
import {
  useApproveBapMutation,
  useRemoveBapDraftMutation,
} from "@/hooks/mutations";
import { resolveApiUrl } from "@/lib/api-client";
import type { VehicleInspectionDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { formatThousand } from "@/utils/formatters";
import {
  BAP_STATUS,
  formatDateTime,
  getFitnessStyle,
  inspectionToBapDocument,
} from "@/utils/vehicleInspection";
import BapDefectList from "./BapDefectList";

interface BapDetailModalProps {
  inspection: VehicleInspectionDto;
  notify: Notify;
  onClose: () => void;
}

/** Detail satu BAP: hasil, temuan, foto supir, dan persetujuan Kepala Mekanik */
export default function BapDetailModal({
  inspection,
  notify,
  onClose,
}: BapDetailModalProps) {
  const { canApproveBap, canSubmitBap } = usePermissions();
  const approve = useApproveBapMutation();
  const removeDraft = useRemoveBapDraftMutation();
  const photo = inspection.attachments.find(
    (file) => file.category === "BAP_DRIVER_PHOTO",
  );
  const number = inspection.inspectionNumber;
  const { signerName, printBap } = useBapPrint(true, notify);
  const photoUrl = photo ? resolveApiUrl(photo.url) : null;

  const handlePrint = () =>
    printBap(inspectionToBapDocument(inspection, photoUrl, signerName));

  const isDraft = inspection.status === "DRAFT";

  const handleApprove = () => {
    approve.mutate(inspection.id, {
      onSuccess: () => {
        notify("success", `${number} disetujui`);
        onClose();
      },
      onError: (error) =>
        notify("warning", "BAP gagal disetujui", error.message),
    });
  };

  const handleRemove = () => {
    removeDraft.mutate(inspection.id, {
      onSuccess: () => {
        notify("success", `Draft ${number} dihapus`);
        onClose();
      },
      onError: (error) =>
        notify("warning", "Draft gagal dihapus", error.message),
    });
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={number}
      description={`${inspection.vehicle.code} · ${inspection.chassis?.code ?? "Tanpa sasis"}`}
      size="2xl"
      footer={
        <>
          {isDraft && canSubmitBap && (
            <Button
              variant="danger"
              isLoading={removeDraft.isPending}
              onClick={handleRemove}>
              Hapus draft
            </Button>
          )}
          <Button variant="outline" icon={Printer} onClick={handlePrint}>
            Cetak BAP
          </Button>
          <Button variant="outline" onClick={onClose}>
            Tutup
          </Button>
          {inspection.status === "SUBMITTED" && canApproveBap && (
            <Button
              variant="success"
              isLoading={approve.isPending}
              onClick={handleApprove}>
              Setujui BAP
            </Button>
          )}
        </>
      }>
      <div className="space-y-5">
        <div className="flex gap-2">
          <StatusBadge style={BAP_STATUS[inspection.status]} />
          {!isDraft && (
            <StatusBadge style={getFitnessStyle(inspection.fitness)} />
          )}
        </div>
        <div className="grid grid-cols-3 gap-4">
          <LabeledValue label="Waktu inspeksi">
            {formatDateTime(inspection.inspectedAt)}
          </LabeledValue>
          <LabeledValue label="Petugas">
            {inspection.verifierName ?? "-"}
          </LabeledValue>
          <LabeledValue label="Supir">
            {inspection.driverName || "-"}
          </LabeledValue>
          <LabeledValue label="Odometer">
            {inspection.odometerKm
              ? `${formatThousand(inspection.odometerKm)} KM`
              : "-"}
          </LabeledValue>
          <LabeledValue label="Lokasi">
            {inspection.locationName ?? "-"}
          </LabeledValue>
        </div>
        <section className="space-y-2">
          <h4 className="text-sm font-extrabold text-slate-900">Temuan</h4>
          <BapDefectList inspection={inspection} />
        </section>
        {inspection.overallNotes && (
          <LabeledValue label="Catatan">{inspection.overallNotes}</LabeledValue>
        )}
        {photoUrl && (
          <img
            src={photoUrl}
            alt="Foto supir di depan unit"
            className="max-h-72 w-full rounded-xl border border-slate-200 bg-slate-50 object-contain"
          />
        )}
      </div>
    </Modal>
  );
}
