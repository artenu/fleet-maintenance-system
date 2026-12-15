// src/utils/userManagement/activityDetail.ts
// Rincian, role, dan baris unduhan log aktivitas
import type { AuditLogDto } from "@/types/apiDtos";
import { ROLE_LABELS, type UserRole } from "@/types/auth/auth";
import { formatDayMonthYear } from "@/utils/dateLabels";
import { formatRupiah } from "@/utils/sparepart";
import { describeAction } from "./activityLabels";

function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && value in ROLE_LABELS;
}

/** Role saat kejadian; log lama masih bisa berisi SURVEYOR */
export function actorRoleLabel(role: string | null): string {
  if (role === "SURVEYOR") {
    return "Surveyor";
  }
  return isUserRole(role) ? ROLE_LABELS[role] : "-";
}

const USER_FIELDS: Record<string, string> = {
  name: "Nama",
  email: "Email",
  role: "Role",
  nik: "NIK",
  poolLocation: "Lokasi",
};

function userValueText(value: unknown): string {
  return isUserRole(value) ? ROLE_LABELS[value] : String(value || "-");
}

interface FieldChange {
  from: unknown;
  to: unknown;
}

function isFieldChange(value: unknown): value is FieldChange {
  return typeof value === "object" && value !== null && "from" in value && "to" in value;
}

/** "Role: Mekanik → Kepala Mekanik" */
function describeUserChanges(changes: unknown): string {
  if (!changes || typeof changes !== "object") {
    return "";
  }
  return Object.entries(changes)
    .filter(([key]) => key in USER_FIELDS)
    .map(([key, value]) => {
      const text = isFieldChange(value)
        ? `${userValueText(value.from)} → ${userValueText(value.to)}`
        : userValueText(value);
      return `${USER_FIELDS[key]}: ${text}`;
    })
    .join(", ");
}

const DETAIL_FIELDS: Record<string, (value: string | number) => string> = {
  reason: (value) => `Alasan: ${value}`,
  grandTotal: (value) => `Total ${formatRupiah(Number(value))}`,
  amount: (value) => formatRupiah(Number(value)),
  position: (value) => `Posisi ${value}`,
  destination: (value) => `Tujuan ${value}`,
  disposition: (value) => (value === "SOLD" ? "Dijual" : "Dimusnahkan"),
  physicalPercent: (value) => `Kondisi ${value}%`,
  quantity: (value) => `Jumlah ${value}`,
  readingKm: (value) => `${Number(value).toLocaleString("id-ID")} KM`,
  plannedDate: (value) => `Rencana ${formatDayMonthYear(String(value))}`,
};

/** Rincian singkat dari metadata (alasan, total, posisi, …) */
export function describeDetail(log: AuditLogDto): string {
  const metadata: Record<string, unknown> = log.metadata;
  const parts = Object.entries(DETAIL_FIELDS).flatMap(([key, format]) => {
    const value = metadata[key];
    return typeof value === "string" || typeof value === "number"
      ? [format(value)]
      : [];
  });
  const newUserRole = isUserRole(metadata.role) ? ROLE_LABELS[metadata.role] : "";
  return [...parts, newUserRole, describeUserChanges(metadata.changes)]
    .filter(Boolean)
    .join(" · ");
}

/** ISO ➔ "15 Des 2026 09.15" (jam lokal) */
export function formatDateTime(value?: string | null): string {
  if (!value) {
    return "-";
  }
  const date = new Date(value);
  const day = date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const time = date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${day} ${time}`;
}

export const ACTIVITY_EXPORT_HEADERS = [
  "Waktu",
  "Nama",
  "Role saat itu",
  "Aktivitas",
  "Objek",
  "Rincian",
];

export function toActivityExportRow(log: AuditLogDto): string[] {
  return [
    formatDateTime(log.createdAt),
    log.actorName ?? "-",
    actorRoleLabel(log.actorRole),
    describeAction(log.action),
    log.targetLabel ?? "",
    describeDetail(log),
  ];
}
