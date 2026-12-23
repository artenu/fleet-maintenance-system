// src/components/vehicleInspection/history/BapActivityTimeline.tsx
// Riwayat BAP: siapa (nama · role), kapan, alasan, dan nilai yang berubah
import { DataStatus } from "@/components/common";
import { useBapActivityQuery } from "@/hooks/queries";
import type { BapActivityDto, BapChangeDto } from "@/types/apiDtos";
import { actorRoleLabel, describeAction } from "@/utils/userManagement";
import { formatChangeValue, formatDateTime } from "@/utils/vehicleInspection";

interface BapActivityTimelineProps {
  inspectionId: string;
}

function ChangeLine({ change }: { change: BapChangeDto }) {
  return (
    <li>
      • {change.label}:{" "}
      <span className="text-slate-500 line-through">
        {formatChangeValue(change.field, change.before)}
      </span>{" "}
      ➔{" "}
      <span className="font-semibold text-slate-900">
        {formatChangeValue(change.field, change.after)}
      </span>
    </li>
  );
}

function fileChanges(entry: BapActivityDto): string[] {
  return [
    ...entry.attachmentsAdded.map((name) => `+ ${name}`),
    ...entry.attachmentsRemoved.map((name) => `− ${name}`),
  ];
}

function ActivityEntry({ entry }: { entry: BapActivityDto }) {
  const files = fileChanges(entry);
  return (
    <li className="relative border-l-2 border-slate-200 pb-4 pl-4 last:pb-0">
      <span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-slate-400" />
      <p className="text-xs font-bold text-slate-900">
        {describeAction(entry.action)}
      </p>
      <p className="text-[11px] text-slate-500">
        {entry.actorName ?? "-"} · {actorRoleLabel(entry.actorRole)} ·{" "}
        {formatDateTime(entry.createdAt)}
      </p>
      {entry.reason && (
        <p className="mt-1 text-xs italic text-slate-700">
          Alasan: "{entry.reason}"
        </p>
      )}
      {entry.changes.length > 0 && (
        <ul className="mt-1 space-y-0.5 text-xs text-slate-700">
          {entry.changes.map((change) => (
            <ChangeLine key={change.field} change={change} />
          ))}
        </ul>
      )}
      {files.length > 0 && (
        <p className="mt-1 text-xs text-slate-600">
          Lampiran: {files.join(", ")}
        </p>
      )}
    </li>
  );
}

/** Terbaru di atas */
export default function BapActivityTimeline({
  inspectionId,
}: BapActivityTimelineProps) {
  const activity = useBapActivityQuery(inspectionId);
  const entries = [...(activity.data ?? [])].reverse();

  return (
    <div className="space-y-2">
      <DataStatus
        isLoading={activity.isLoading}
        error={activity.error}
        onRetry={() => void activity.refetch()}
      />
      {activity.data && entries.length === 0 && (
        <p className="text-xs text-slate-500">Belum ada aktivitas tercatat.</p>
      )}
      {entries.length > 0 && (
        <ol>
          {entries.map((entry) => (
            <ActivityEntry key={entry.id} entry={entry} />
          ))}
        </ol>
      )}
    </div>
  );
}
