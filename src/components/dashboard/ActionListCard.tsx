// src/components/dashboard/ActionListCard.tsx
import { Button, Card } from "@/components/common";
import { ACTION_GROUPS, ACTION_TONE_DOT } from "@/constants/dashboard";
import type { DashboardAction } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";

interface ActionListCardProps {
  actions: DashboardAction[];
  onAction: (action: DashboardAction) => void;
}

function ActionRow({
  action,
  onAction,
}: {
  action: DashboardAction;
  onAction: (action: DashboardAction) => void;
}) {
  return (
    <li className="flex items-center gap-3.5 border-t border-slate-100 px-5 py-3.5">
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${ACTION_TONE_DOT[action.tone]}`}
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <strong className="text-[15px] font-bold text-slate-900">
          {action.title}
        </strong>
        <span className="truncate text-[13px] text-slate-500">
          {action.detail}
        </span>
      </span>
      <Button
        variant="outline"
        size="sm"
        className="shrink-0"
        onClick={() => onAction(action)}
      >
        {action.actionLabel}
      </Button>
    </li>
  );
}

/** "Perlu tindakan (n)": grup Mendesak · hari ini / Minggu ini */
export default function ActionListCard({
  actions,
  onAction,
}: ActionListCardProps) {
  return (
    <Card className="overflow-hidden p-0!">
      <div className="flex items-center justify-between px-5 py-4">
        <h2 className="text-base font-extrabold text-slate-900">
          Perlu tindakan ({actions.length})
        </h2>
        <span className="text-xs text-slate-500">
          urut dari yang paling berbahaya
        </span>
      </div>
      {actions.length === 0 && (
        <p className="border-t border-slate-100 px-5 py-6 text-sm text-slate-500">
          Tidak ada yang perlu ditindaklanjuti. Semua aman.
        </p>
      )}
      {ACTION_GROUPS.map((group) => {
        const items = actions.filter((a) => a.urgency === group.urgency);
        if (items.length === 0) {
          return null;
        }
        return (
          <section key={group.urgency}>
            <h3
              className={`px-5 py-2 text-xs font-extrabold uppercase tracking-wide ${group.className}`}
            >
              {group.label}
            </h3>
            <ul>
              {items.map((action) => (
                <ActionRow
                  key={action.id}
                  action={action}
                  onAction={onAction}
                />
              ))}
            </ul>
          </section>
        );
      })}
    </Card>
  );
}
