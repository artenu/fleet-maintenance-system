// src/components/vehicleInspection/batteryCheck/BatterySecurityCard.tsx
import { ShieldCheck, Lock, AlertTriangle } from "lucide-react";
import { Badge, SegmentedControl } from "@/components/common";
import type { SegmentedOption } from "@/types/components/common/commonTypes";

export interface BatterySecurityCardProps {
  /** null = belum diisi */
  isLockedWithChain: boolean | null;
  onChangeLock: (isLocked: boolean) => void;
}

type LockAnswer = "LOCKED" | "UNLOCKED";

const LOCK_OPTIONS: SegmentedOption<LockAnswer>[] = [
  {
    value: "LOCKED",
    label: "Tergembok & dirantai",
    shortLabel: "Tergembok",
    variant: "success",
  },
  {
    value: "UNLOCKED",
    label: "Belum digembok",
    shortLabel: "Belum digembok",
    variant: "danger",
  },
];

const CARD_TONE = {
  LOCKED: {
    card: "bg-emerald-50/50 border-emerald-200",
    icon: "bg-emerald-600 text-white",
  },
  UNLOCKED: {
    card: "bg-rose-50 border-rose-300",
    icon: "bg-rose-600 text-white",
  },
  EMPTY: {
    card: "bg-white border-slate-200",
    icon: "bg-slate-100 text-slate-600",
  },
};

function toAnswer(isLocked: boolean | null): LockAnswer | null {
  if (isLocked === null) {
    return null;
  }
  return isLocked ? "LOCKED" : "UNLOCKED";
}

/**
 * Sub-komponen pengecekan keamanan gembok dan rantai kotak aki unit (SOP ALN Anti-Pencurian)
 */
export default function BatterySecurityCard({
  isLockedWithChain,
  onChangeLock,
}: BatterySecurityCardProps) {
  const answer = toAnswer(isLockedWithChain);
  const tone = CARD_TONE[answer ?? "EMPTY"];
  const Icon = answer === "LOCKED" ? ShieldCheck : Lock;

  return (
    <div className={`p-4 rounded-xl border transition-all ${tone.card}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`grid h-9 w-9 place-items-center rounded-xl ${tone.icon}`}>
            <Icon size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">
              Kotak aki tergembok &amp; dirantai rapat sesuai SOP?{" "}
              <span className="text-red-500">*</span>
            </p>
            <p className="text-[11px] text-slate-500">
              Wajib dikunci rapat sebelum unit berangkat supaya aki tidak hilang
              di jalan
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {answer === null && <Badge variant="neutral">Belum diisi</Badge>}
          <SegmentedControl
            options={LOCK_OPTIONS}
            value={answer}
            onChange={(value) => onChangeLock(value === "LOCKED")}
            size="sm"
            ariaLabel="Gembok kotak aki"
          />
        </div>
      </div>

      {answer === "UNLOCKED" && (
        <div className="mt-3 flex items-start gap-2 text-xs text-rose-700 bg-rose-100/60 p-2.5 rounded-lg border border-rose-200">
          <AlertTriangle size={15} className="shrink-0 mt-0.5" />
          <span>
            <strong>PERINGATAN SOP POOL:</strong> Unit dilarang keluar pool/depo
            jika kotak aki belum dipasangi rantai gembok standar PT ALN!
          </span>
        </div>
      )}
    </div>
  );
}
