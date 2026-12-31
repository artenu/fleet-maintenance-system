// src/utils/userManagement/activityDetail.ts
// Rincian, role, dan baris unduhan log aktivitas
import type { AuditLogDto } from "@/types/apiDtos";
import { ROLE_LABELS, type UserRole } from "@/types/auth/auth";
import { formatDayMonthYear } from "@/utils/dateLabels";
import { formatRupiah } from "@/utils/sparepart";
import { toTireChangeRows } from "@/utils/tireEdit";
import { toBapChangeRows, toBapFileLines, toBapNotes, type ChangeRow } from "@/utils/vehicleInspection";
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

export interface ActivityFact {
  label: string;
  value: string;
}

/** Isi modal detail satu log; semua nilai sudah berupa teks yang mudah dibaca */
export interface ActivityDetailView {
  reason: string | null;
  facts: ActivityFact[];
  changes: ChangeRow[];
  files: string[];
  notes: string[];
}

const DETAIL_FACTS: Record<string, { label: string; format: (value: string | number) => string }> = {
  serialNumber: { label: "Nomor seri", format: String },
  poNumber: { label: "PO", format: String },
  lineCount: { label: "Jumlah barang", format: String },
  grandTotal: { label: "Total", format: (value) => formatRupiah(Number(value)) },
  amount: { label: "Nominal", format: (value) => formatRupiah(Number(value)) },
  position: { label: "Posisi", format: String },
  destination: { label: "Tujuan", format: String },
  disposition: {
    label: "Keputusan",
    format: (value) => (value === "SOLD" ? "Dijual" : "Dimusnahkan"),
  },
  physicalPercent: { label: "Kondisi fisik", format: (value) => `${value}%` },
  quantity: { label: "Jumlah", format: String },
  readingKm: { label: "Odometer", format: (value) => `${Number(value).toLocaleString("id-ID")} KM` },
  plannedDate: { label: "Rencana", format: (value) => formatDayMonthYear(String(value)) },
};

const LIST_FACTS: Record<string, string> = {
  items: "Barang",
  requestNumbers: "Dari permintaan",
};

/** Metadata berupa daftar teks (barang, nomor permintaan) ➔ satu baris dipisah koma */
function toListFacts(metadata: Record<string, unknown>): ActivityFact[] {
  return Object.entries(LIST_FACTS).flatMap(([key, label]) => {
    const value = metadata[key];
    const texts = Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === "string") : [];
    return texts.length > 0 ? [{ label, value: texts.join(", ") }] : [];
  });
}

function toFacts(metadata: Record<string, unknown>): ActivityFact[] {
  const facts = Object.entries(DETAIL_FACTS).flatMap(([key, { label, format }]) => {
    const value = metadata[key];
    return typeof value === "string" || typeof value === "number" ? [{ label, value: format(value) }] : [];
  });
  facts.push(...toListFacts(metadata));
  return isUserRole(metadata.role) ? [...facts, { label: "Role", value: ROLE_LABELS[metadata.role] }] : facts;
}

/** Perubahan data user: { role: { from, to } } ➔ baris Sebelum / Sesudah */
function toUserChangeRows(changes: unknown): ChangeRow[] {
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) {
    return [];
  }
  return Object.entries(changes)
    .filter(([key, value]) => key in USER_FIELDS && isFieldChange(value))
    .map(([key, value]) => {
      const change = value as FieldChange;
      return { label: USER_FIELDS[key], before: userValueText(change.from), after: userValueText(change.to) };
    });
}

/** Data user yang diisi tanpa nilai lama (mis. saat user dibuat) */
function toUserValueFacts(changes: unknown): ActivityFact[] {
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) {
    return [];
  }
  return Object.entries(changes)
    .filter(([key, value]) => key in USER_FIELDS && !isFieldChange(value))
    .map(([key, value]) => ({ label: USER_FIELDS[key], value: userValueText(value) }));
}

/** Format perubahan berbeda per jenis log: BAP & ban berupa daftar, user berupa objek */
function toChangeRows(log: AuditLogDto, changes: unknown): ChangeRow[] {
  if (log.action.startsWith("bap.")) {
    return toBapChangeRows(changes);
  }
  if (log.action === "tire.update") {
    return toTireChangeRows(changes);
  }
  return toUserChangeRows(changes);
}

export function toActivityDetailView(log: AuditLogDto): ActivityDetailView {
  const metadata: Record<string, unknown> = log.metadata;
  const isBap = log.action.startsWith("bap.");
  return {
    reason: typeof metadata.reason === "string" && metadata.reason ? metadata.reason : null,
    facts: [...toFacts(metadata), ...toUserValueFacts(metadata.changes)],
    changes: toChangeRows(log, metadata.changes),
    files: isBap ? toBapFileLines(metadata) : [],
    notes: isBap ? toBapNotes(metadata) : [],
  };
}

/** Ringkasan satu baris untuk tabel; rincian lengkap ada di modal */
export function describeDetailSummary(log: AuditLogDto): string {
  const view = toActivityDetailView(log);
  return [
    view.reason ? `Alasan: ${view.reason}` : "",
    ...view.facts.slice(0, 2).map((fact) => `${fact.label}: ${fact.value}`),
    view.changes.length > 0 ? `${view.changes.length} perubahan` : "",
    view.files.length > 0 ? `${view.files.length} lampiran` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

/** Rincian lengkap dalam satu baris teks (unduhan CSV) */
export function describeDetail(log: AuditLogDto): string {
  const view = toActivityDetailView(log);
  return [
    view.reason ? `Alasan: ${view.reason}` : "",
    ...view.facts.map((fact) => `${fact.label}: ${fact.value}`),
    ...view.changes.map((row) => `${row.label}: ${row.before} → ${row.after}`),
    view.files.length > 0 ? `Lampiran: ${view.files.join(", ")}` : "",
    ...view.notes,
  ]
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
