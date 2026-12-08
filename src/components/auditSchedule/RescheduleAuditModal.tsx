// src/components/auditSchedule/RescheduleAuditModal.tsx
import type { RescheduleAuditModalProps } from "@/types/TireAuditScheduleView/TireAuditScheduleViewTypes";
import { Modal, Button } from "@/components/common";
import { NumberInput, TextArea } from "@/components/forms";
import { formatWeekdayDayMonth } from "@/utils/dateLabels";

/**
 * Modal dispensasi: mundurkan batas audit bulan ini N hari (Kepala Mekanik / Admin).
 */
export default function RescheduleAuditModal({
  targetTruck,
  currentDueDate,
  newDueDate,
  extendDays,
  onExtendDaysChange,
  rescheduleReason,
  onRescheduleReasonChange,
  onClose,
  onConfirm,
}: RescheduleAuditModalProps) {
  if (!targetTruck) {
    return null;
  }

  const isInvalidDays = extendDays < 1;
  const isMissingReason = !rescheduleReason?.trim();

  return (
    <Modal
      isOpen={Boolean(targetTruck)}
      onClose={onClose}
      title={`Tunda audit ${targetTruck.unitCode}`}
      description={`${targetTruck.plateNumber} · Pengemudi ${targetTruck.driver}`}
      size="md">
      <form onSubmit={onConfirm} className="space-y-4">
        <NumberInput
          label="Mundur berapa hari?"
          value={extendDays}
          onChange={onExtendDaysChange}
          suffixText="Hari"
          error={isInvalidDays ? "Minimal 1 hari" : undefined}
          required
        />

        <div className="rounded-xl border border-blue-200 bg-blue-50/80 p-3 text-sm text-blue-900">
          Batas audit <strong>{formatWeekdayDayMonth(currentDueDate)}</strong>{" "}
          menjadi{" "}
          <strong>
            {isInvalidDays ? "-" : formatWeekdayDayMonth(newDueDate)}
          </strong>
          .
        </div>

        <TextArea
          label="Alasan"
          rows={3}
          value={rescheduleReason}
          onChange={(e) => onRescheduleReasonChange(e.target.value)}
          placeholder="Contoh: truk sedang mengantar kontainer ke Belawan"
          required
        />

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-2">
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          <Button
            variant="secondary"
            disabled={isInvalidDays || isMissingReason}
            type="submit">
            Simpan dispensasi
          </Button>
        </div>
      </form>
    </Modal>
  );
}
