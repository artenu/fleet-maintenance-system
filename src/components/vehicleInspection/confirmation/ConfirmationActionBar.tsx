// src/components/vehicleInspection/confirmation/ConfirmationActionBar.tsx
import { FileCheck, Lock } from "lucide-react";
import { Button } from "@/components/common";
import { usePermissions } from "@/hooks/auth";
import type { BapGap, InspectionTab } from "@/types/VehicleInspection";

export interface ConfirmationActionBarProps {
  /** Yang belum diisi; kosong = boleh dikirim */
  gaps: BapGap[];
  onSelectTab: (tab: InspectionTab) => void;
  isSubmitted: boolean;
  isSaving: boolean;
  /** Hanya mode API */
  onSaveDraft?: () => void;
  onSubmit: () => void;
  onReset: () => void;
  /** Default "Kirim BAP"; mode revisi: "Simpan revisi" */
  submitLabel?: string;
}

/**
 * Sub-komponen toolbar tombol aksi submit dan reset Berita Acara Pemeriksaan (BAP)
 */
export default function ConfirmationActionBar({
  gaps,
  onSelectTab,
  isSubmitted,
  isSaving,
  onSaveDraft,
  onSubmit,
  onReset,
  submitLabel = "Kirim BAP",
}: ConfirmationActionBarProps) {
  const { canSubmitBap } = usePermissions();
  return (
    <div className="space-y-3 pt-2">
      {canSubmitBap && !isSubmitted && gaps.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
          <p className="text-xs font-bold text-slate-900">
            Belum bisa dikirim. Yang masih kosong:
          </p>
          <ul className="mt-2 space-y-1.5">
            {gaps.map((gap) => (
              <li
                key={gap.tab}
                className="flex items-center justify-between gap-3 text-xs text-slate-700">
                {gap.text}
                {gap.tab !== "CONFIRMATION" && (
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => onSelectTab(gap.tab)}>
                    Isi sekarang
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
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
                disabled={gaps.length > 0 || isSubmitted}
                className="text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white px-5 py-2">
                <FileCheck size={16} className="mr-1.5" />
                {isSubmitted ? "BAP terkirim" : submitLabel}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
