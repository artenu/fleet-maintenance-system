// src/hooks/auth/usePermissions.ts
import { useMemo } from "react";
import {
  getRolePermissions,
  type RolePermissions,
} from "@/utils/auth/permissions";
import { useAuth } from "./useAuth";

export function usePermissions(): RolePermissions {
  const { user } = useAuth();
  return useMemo(() => getRolePermissions(user?.role), [user?.role]);
}
