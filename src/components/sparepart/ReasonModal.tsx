// src/components/sparepart/ReasonModal.tsx
import { useState, type FormEvent } from "react";
import { Button, Modal } from "@/components/common";
import { TextArea } from "@/components/forms";
import type { ButtonVariant } from "@/types/components/common/commonTypes";

interface ReasonModalProps {
  isOpen: boolean;
  title: string;
  description?: string;
  placeholder: string;
  confirmLabel: string;
  confirmVariant?: ButtonVariant;
  isPending: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

/** Aksi yang butuh alasan: tolak / batalkan / tutup PO, setujui / batalkan tagihan */
export default function ReasonModal({
  isOpen,
  title,
  description,
  placeholder,
  confirmLabel,
  confirmVariant = "danger",
  isPending,
  onClose,
  onConfirm,
}: ReasonModalProps) {
  const [reason, setReason] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (reason.trim()) {
      onConfirm(reason.trim());
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} description={description} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <TextArea
          label="Alasan"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={placeholder}
          required
        />
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          <Button
            variant={confirmVariant}
            type="submit"
            isLoading={isPending}
            disabled={!reason.trim()}>
            {confirmLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
