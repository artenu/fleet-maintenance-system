// src/components/vehicleInspection/confirmation/ConfirmationActionBar.tsx
import { XCircle, FileCheck, Lock } from "lucide-react";
import { Button } from "@/components/common";
import { usePermissions } from "@/hooks/auth";
import { DRIVER_PHOTO_SOP_GUIDELINES } from "@/constants/vehicleInspection";

export interface ConfirmationActionBarProps {
  driverPhotoUrl: string | null;
  isSubmitted: boolean;
  isSaving: boolean;
  /** Hanya mode API */
  onSaveDraft?: () => void;
  onSubmit: () => void;
  onReset: () => void;
}

/**
 * Sub-komponen toolbar tombol aksi submit dan reset Berita Acara Pemeriksaan (BAP)
 */
export default function ConfirmationActionBar({
  driverPhotoUrl,
  isSubmitted,
  isSaving,
  onSaveDraft,
  onSubmit,
  onReset,
}: ConfirmationActionBarProps) {
  const { canSubmitBap } = usePermissions();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
      <Button
        type="button"
        variant="outline"
        onClick={onReset}
        disabled={isSaving}
        className="text-xs">
        Reset Formulir
      </Button>

      <div className="flex items-center gap-2">
        {!canSubmitBap ? (
          <span className="text-[11px] text-slate-600 font-semibold flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <Lock size={13} className="text-slate-400" />
            Submit BAP hanya untuk Mekanik, Kepala Mekanik, atau Admin
          </span>
        ) : (
          <>
            {!driverPhotoUrl && (
              <span className="text-[11px] text-rose-600 font-bold flex items-center gap-1">
                <XCircle size={13} />
                {DRIVER_PHOTO_SOP_GUIDELINES.warningMissingPhoto}
              </span>
            )}

            {onSaveDraft && !isSubmitted && (
              <Button
                variant="outline"
                onClick={onSaveDraft}
                disabled={isSaving}>
                Simpan draft
              </Button>
            )}

            <Button
              type="button"
              variant="primary"
              isLoading={isSaving}
              onClick={onSubmit}
              disabled={!driverPhotoUrl || isSubmitted}
              className="text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white px-5 py-2">
              <FileCheck size={16} className="mr-1.5" />
              {isSubmitted
                ? "BAP terkirim"
                : "Kirim BAP"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
