// src/types/UserManagementView/index.ts
import type { UserRole } from "@/types/auth/auth";

export type UserManagementTab = "users" | "activity" | "access";

export interface UserFormValues {
  name: string;
  email: string;
  role: UserRole;
  nik: string;
  poolLocation: string;
  password: string;
}
