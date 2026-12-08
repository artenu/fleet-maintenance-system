// src/constants/auditSchedule/auditScheduleConstants.ts
import type { BadgeVariant } from "@/types/components/common/commonTypes";
import type { AuditStatus } from "@/types/TireAuditScheduleView/TireAuditScheduleViewTypes";

export interface AuditStatusConfig {
  label: string;
  badgeVariant: BadgeVariant;
  pulse?: boolean;
}

export const AUDIT_STATUS_CONFIGS: Record<AuditStatus, AuditStatusConfig> = {
  OVERDUE: {
    label: "OVERDUE",
    badgeVariant: "danger",
    pulse: true,
  },
  DUE_SOON: {
    label: "SEGERA JATUH TEMPO",
    badgeVariant: "warning",
    pulse: true,
  },
  RESCHEDULED: {
    label: "DISPENSASI",
    badgeVariant: "info",
  },
  PENDING: {
    label: "BELUM DIAUDIT",
    badgeVariant: "neutral",
  },
  COMPLETED: {
    label: "SUDAH DIAUDIT",
    badgeVariant: "success",
  },
};
