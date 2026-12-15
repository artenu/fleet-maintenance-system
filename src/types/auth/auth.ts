// src/types/auth/auth.ts
import type { components } from "@/types/api-schema";

export type UserRole = components["schemas"]["UserRole"];
export type UserStatus = components["schemas"]["UserStatus"];
export type ApiUser = components["schemas"]["UserResponseDto"];
export type AuthTokenResponse = components["schemas"]["AuthTokenResponseDto"];
export type LoginPayload = components["schemas"]["LoginDto"];

export interface AuthUser {
  id: string;
  email?: string;
  nik: string;
  name: string;
  role: UserRole;
  status?: UserStatus;
  roleLabel: string;
  avatarUrl?: string;
  poolLocation: string;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Admin Sistem",
  FINANCE_HEAD: "Kepala Finance",
  FINANCE: "Staf Finance",
  HEAD_MECHANIC: "Kepala Mekanik",
  MECHANIC: "Mekanik",
  WAREHOUSE_HEAD: "Kepala Gudang",
  WAREHOUSE_ADMIN: "Staf Gudang",
  VIEWER: "Direktur / Manajemen",
};

export function mapApiUserToAuthUser(user: ApiUser): AuthUser {
  return {
    id: user.id,
    email: user.email,
    nik: user.nik || "-",
    name: user.name,
    role: user.role,
    status: user.status,
    roleLabel: ROLE_LABELS[user.role],
    poolLocation: user.poolLocation || "Pool PT ALN",
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  };
}

export function formatActorBadge(
  user: Pick<AuthUser, "name" | "nik" | "roleLabel">,
): string {
  if (user.nik && user.nik !== "-") {
    return `${user.name} (${user.nik})`;
  }
  return `${user.name} (${user.roleLabel})`;
}

/**
 * Fallback Mock User (hanya aktif jika VITE_USE_MOCK=true atau modul mock belum dimigrasi)
 */
export const mockCurrentSurveyor: AuthUser = {
  id: "USR-SRV-042",
  email: "eko.wahyudi@fms.local",
  nik: "SRV-2026-042",
  name: "Budi Santoso",
  role: "MECHANIC",
  status: "ACTIVE",
  roleLabel: ROLE_LABELS.MECHANIC,
  poolLocation: "Pool Cakung - Jakarta Timur",
};

export const mockUsersByRole: Record<UserRole, AuthUser> = {
  MECHANIC: mockCurrentSurveyor,
  FINANCE_HEAD: {
    id: "USR-FIN-001",
    email: "fika@fms.local",
    nik: "-",
    name: "Fika",
    role: "FINANCE_HEAD",
    status: "ACTIVE",
    roleLabel: ROLE_LABELS.FINANCE_HEAD,
    poolLocation: "Pool Cakung - Jakarta Timur",
  },
  WAREHOUSE_HEAD: {
    id: "USR-WH-002",
    email: "heny@fms.local",
    nik: "-",
    name: "Heny",
    role: "WAREHOUSE_HEAD",
    status: "ACTIVE",
    roleLabel: ROLE_LABELS.WAREHOUSE_HEAD,
    poolLocation: "Pool Cakung - Jakarta Timur",
  },
  HEAD_MECHANIC: {
    id: "USR-MECH-012",
    email: "agus.supriyadi@fms.local",
    nik: "MEC-2026-012",
    name: "Agus Supriyadi",
    role: "HEAD_MECHANIC",
    status: "ACTIVE",
    roleLabel: ROLE_LABELS.HEAD_MECHANIC,
    poolLocation: "Pool Cakung - Jakarta Timur",
  },
  WAREHOUSE_ADMIN: {
    id: "USR-WH-001",
    email: "dewi.lestari@fms.local",
    nik: "WH-2026-001",
    name: "Dewi Lestari",
    role: "WAREHOUSE_ADMIN",
    status: "ACTIVE",
    roleLabel: ROLE_LABELS.WAREHOUSE_ADMIN,
    poolLocation: "Pool Cakung - Jakarta Timur",
  },
  ADMIN: {
    id: "USR-ADM-001",
    email: "admin@fms.local",
    nik: "ADM-2026-001",
    name: "Dewi Anggraini",
    role: "ADMIN",
    status: "ACTIVE",
    roleLabel: ROLE_LABELS.ADMIN,
    poolLocation: "Head Office PT ALN",
  },
  FINANCE: {
    id: "USR-FIN-003",
    email: "rudi.hermawan@fms.local",
    nik: "FIN-2026-003",
    name: "Rudi Hermawan",
    role: "FINANCE",
    status: "ACTIVE",
    roleLabel: ROLE_LABELS.FINANCE,
    poolLocation: "Head Office PT ALN",
  },
  VIEWER: {
    id: "USR-VIEW-001",
    email: "viewer@fms.local",
    nik: "VW-2026-001",
    name: "Viewer Manajemen",
    role: "VIEWER",
    status: "ACTIVE",
    roleLabel: ROLE_LABELS.VIEWER,
    poolLocation: "Head Office PT ALN",
  },
};
