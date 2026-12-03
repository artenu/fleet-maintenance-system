import { useContext } from "react";
import {
  AuthContext,
  type AuthContextValue,
} from "@/context/authContextInstance";
import { type AuthUser, mockCurrentSurveyor } from "@/types/auth/auth";

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

export function useCurrentUser(): AuthUser {
  const { user } = useAuth();
  return user ?? mockCurrentSurveyor;
}
