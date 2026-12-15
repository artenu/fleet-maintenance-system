// src/components/tireDetail/TireLatestStatus.tsx
import { getConditionText } from "@/utils/tireManagement";
import { FactCard } from "@/components/common";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";
import { MAX_PUNCTURES } from "@/constants/tireDetail";
import { formatDayMonthYear, formatWeekdayDayMonth } from "@/utils/dateLabels";
import { calculateTireExpiryInfo } from "@/utils/tireManagement/tireCalculations";
import {
  formatKm,
  formatRupiah,
  getRetreadText,
  getTireLocationText,
  getTireStatusSummary,
  isWheelPosition,
  sortEventsNewestFirst,
  type TireSummaryTone,
} from "@/utils/tireDetail";
import { ConditionBar } from "./TireBadges";
import WheelPositionDiagram from "./WheelPositionDiagram";

const SUMMARY_TONE_CLASSES: Record<TireSummaryTone, string> = {
  ok: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  danger: "border-red-200 bg-red-50 text-red-800",
  decision: "border-orange-200 bg-orange-50 text-orange-800",
  final: "border-slate-200 bg-slate-50 text-slate-700",
};

function getLocationSince(record: TireLifecycleRecord): string | null {
  const placed = sortEventsNewestFirst(record.events).find(
    (e) =>
      e.toPosition === record.currentPosition && e.eventType !== "INSPECTED",
  );
  return placed ? placed.eventDate : null;
}

function LocationCard({ record }: { record: TireLifecycleRecord }) {
  const since = getLocationSince(record);
  const isMounted = record.currentLocationStatus === "MOUNTED";
  const subParts = [
    isMounted ? record.currentPlateNumber : null,
    since ? `sejak ${formatDayMonthYear(since)}` : null,
  ].filter(Boolean);
  return (
    <FactCard
      label="Lokasi sekarang"
      value={getTireLocationText(record)}
      sub={subParts.join(" · ") || undefined}
    >
      {isMounted && isWheelPosition(record.currentPosition) && (
        <WheelPositionDiagram marks={{ [record.currentPosition]: "TO" }} />
      )}
    </FactCard>
  );
}

function ExpiryOrFinalCard({
  record,
  canViewFinancials,
}: {
  record: TireLifecycleRecord;
  canViewFinancials: boolean;
}) {
  if (record.finalDisposition) {
    const isSold = record.finalDisposition === "SOLD";
    const buyer = isSold && record.buyerName ? `ke ${record.buyerName}` : "";
    const price =
      isSold && canViewFinancials && record.salePrice !== undefined
        ? ` · ${formatRupiah(record.salePrice)}`
        : "";
    return (
      <FactCard
        label="Status akhir"
        value={isSold ? "Dijual" : "Dimusnahkan"}
        sub={`${formatDayMonthYear(record.disposedAt)} ${buyer}${price}`.trim()}
      />
    );
  }
  const expiry = calculateTireExpiryInfo(record.sourceTire);
  return (
    <FactCard
      label="Masa pakai"
      value={
        expiry.expiryDate
          ? `Sampai ${formatDayMonthYear(expiry.expiryDate)}`
          : "Tidak dibatasi"
      }
      sub={
        expiry.ruleLabel ??
        "Batas 1 tahun hanya untuk ban baru terpasang / 5 tahun di gudang"
      }
    />
  );
}

interface TireLatestStatusProps {
  record: TireLifecycleRecord;
  canViewFinancials: boolean;
}

/** Tab "Status terakhir": 6 kartu fakta + kotak status berwarna */
export default function TireLatestStatus({
  record,
  canViewFinancials,
}: TireLatestStatusProps) {
  const summary = getTireStatusSummary(record);
  const retread = getRetreadText(record.currentRetreadStatus);

  return (
    <div className="flex flex-col gap-3 pt-5">
      <div className="grid grid-cols-2 gap-3">
        <LocationCard record={record} />
        <FactCard
          label="Kondisi fisik"
          value={getConditionText(record.sourceTire)}
          sub={
            record.lastInspectionDate
              ? `Inspeksi terakhir ${formatWeekdayDayMonth(record.lastInspectionDate)}`
              : "Belum pernah diinspeksi"
          }
        >
          {!record.sourceTire.conditionState && (
            <ConditionBar
              percent={record.lastPhysicalPercent}
              className="w-full"
            />
          )}
        </FactCard>
        <FactCard
          label="Jarak tempuh"
          value={formatKm(record.accumulatedKm)}
          sub={
            record.initialInstallDate
              ? `Sejak pemakaian pertama ${formatDayMonthYear(record.initialInstallDate)}`
              : "Belum pernah dipasang"
          }
        />
        <FactCard
          label="Status vulkanisir"
          value={retread.value}
          sub={retread.sub}
        />
        <ExpiryOrFinalCard
          record={record}
          canViewFinancials={canViewFinancials}
        />
        <FactCard
          label="Bocor / tambal"
          value={`${record.totalPunctures} dari ${MAX_PUNCTURES}`}
          sub={`Afkir wajib setelah ${MAX_PUNCTURES}× tambal`}
        />
      </div>
      <div
        className={`rounded-xl border px-3.5 py-3 text-sm ${SUMMARY_TONE_CLASSES[summary.tone]}`}
      >
        <strong>{summary.title}</strong> {summary.text}
      </div>
    </div>
  );
}
