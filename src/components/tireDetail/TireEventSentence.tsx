// src/components/tireDetail/TireEventSentence.tsx
import type { ReactNode } from "react";
import type {
  TireLifecycleEvent,
  TireLifecycleRecord,
} from "@/types/TireLifecycleView";
import { formatRupiah, isFirstInstallEvent } from "@/utils/tireDetail";
import PositionChange, { PositionPill } from "./PositionChange";

interface TireEventSentenceProps {
  event: TireLifecycleEvent;
  record: TireLifecycleRecord;
  canViewFinancials: boolean;
}

function unitText(event: TireLifecycleEvent): string {
  return event.unitCodeSnapshot ?? event.plateNumberSnapshot ?? "";
}

function priceText(amount: number | undefined, canView: boolean): ReactNode {
  if (!canView || amount === undefined) {
    return null;
  }
  return <strong> · {formatRupiah(amount)}</strong>;
}

function InstalledSentence({ event, record }: TireEventSentenceProps) {
  if (isFirstInstallEvent(event, record)) {
    return (
      <>
        Pemakaian pertama: <PositionPill position={event.toPosition} isNew />{" "}
        {unitText(event)}
        {event.plateNumberSnapshot && ` (${event.plateNumberSnapshot})`}
        {event.physicalPercent !== undefined &&
          ` · kondisi awal ${event.physicalPercent}%`}
      </>
    );
  }
  return (
    <>
      Dipasang di <PositionPill position={event.toPosition} isNew />{" "}
      {unitText(event)}
      {event.fromPosition === "GUDANG" && ", dari gudang"}
    </>
  );
}

/** Kalimat isi satu kejadian di timeline (dengan pil posisi) */
export default function TireEventSentence(props: TireEventSentenceProps) {
  const { event, canViewFinancials } = props;
  switch (event.eventType) {
    case "PURCHASED":
      return (
        <>
          Dibeli
          {props.record.supplierName && ` dari ${props.record.supplierName}`}
          {priceText(event.amount, canViewFinancials)}
        </>
      );
    case "RECEIVED_TO_WAREHOUSE":
      return <>Diterima di gudang</>;
    case "INSTALLED":
      return <InstalledSentence {...props} />;
    case "REMOVED":
    case "ROTATED":
    case "TRANSFERRED":
    case "SPARE_SWAP":
      return (
        <>
          <PositionChange from={event.fromPosition} to={event.toPosition} />
          {unitText(event) && <>&nbsp;di {unitText(event)}</>}
        </>
      );
    case "INSPECTED":
      return (
        <>
          Kondisi fisik <strong>{event.physicalPercent ?? "-"}%</strong>
        </>
      );
    case "SENT_TO_RETREAD":
      return <>Dikirim ke rekanan vulkanisir</>;
    case "RETREADED":
      return (
        <>
          Selesai vulkanisir, sekarang{" "}
          <strong>{event.retreadStatusAfter}</strong>
          {priceText(event.amount, canViewFinancials)}
        </>
      );
    case "DISPOSED_SOLD":
      return (
        <>
          Status akhir: dijual
          {priceText(event.amount, canViewFinancials)}
        </>
      );
    case "DISPOSED_SCRAPPED":
      return <>Status akhir: dimusnahkan</>;
    default:
      return <>{event.notes}</>;
  }
}
